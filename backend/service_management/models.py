from django.db import models


class Component(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2)
    repair_price = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        return self.name


class Vehicle(models.Model):
    vehicle_number = models.CharField(max_length=50, unique=True)
    owner_name = models.CharField(max_length=100)
    vehicle_type = models.CharField(max_length=50)
    status = models.CharField(max_length=50, default="Pending")

    def __str__(self):
        return self.vehicle_number


class Issue(models.Model):
    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.CASCADE,
        related_name="issues"
    )

    title = models.CharField(max_length=200)
    description = models.TextField()

    def __str__(self):
        return self.title


class RepairItem(models.Model):

    ACTION_CHOICES = [
        ("NEW", "New Component"),
        ("REPAIR", "Repair Existing Component"),
    ]

    issue = models.ForeignKey(
        Issue,
        on_delete=models.CASCADE,
        related_name="repair_items"
    )

    component = models.ForeignKey(
        Component,
        on_delete=models.CASCADE
    )

    action_type = models.CharField(
        max_length=20,
        choices=ACTION_CHOICES
    )

    quantity = models.PositiveIntegerField(default=1)

    def __str__(self):
        return f"{self.component.name} - {self.action_type}"


class Invoice(models.Model):

    PAYMENT_STATUS = [
        ("PENDING", "Pending"),
        ("PAID", "Paid")
    ]

    vehicle = models.ForeignKey(
        Vehicle,
        on_delete=models.CASCADE
    )

    subtotal = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    labor_charge = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    total_amount = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    payment_status = models.CharField(
        max_length=20,
        choices=PAYMENT_STATUS,
        default="PENDING"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def calculate_total(self):
        subtotal = 0

        issues = Issue.objects.filter(vehicle=self.vehicle)

        for issue in issues:
            for item in issue.repair_items.all():

                if item.action_type == "NEW":
                    subtotal += (
                        item.component.purchase_price * item.quantity
                    )

                elif item.action_type == "REPAIR":
                    subtotal += (
                        item.component.repair_price * item.quantity
                    )

        self.subtotal = subtotal
        self.total_amount = subtotal + self.labor_charge

    def save(self, *args, **kwargs):
        self.calculate_total()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"Invoice {self.id}"