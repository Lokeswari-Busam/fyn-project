from decimal import Decimal
from rest_framework import status
from rest_framework import viewsets
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from django.db.models import Sum
from django.utils import timezone
from django.contrib.auth import authenticate
from .models import (
    Component,
    Vehicle,
    Issue,
    RepairItem,
    Invoice
)

from .serializers import (
    ComponentSerializer,
    VehicleSerializer,
    IssueSerializer,
    RepairItemSerializer,
    InvoiceSerializer
)


class ComponentViewSet(viewsets.ModelViewSet):
    queryset = Component.objects.all()
    serializer_class = ComponentSerializer


class VehicleViewSet(viewsets.ModelViewSet):
    queryset = Vehicle.objects.all()
    serializer_class = VehicleSerializer


class IssueViewSet(viewsets.ModelViewSet):
    queryset = Issue.objects.all()
    serializer_class = IssueSerializer


class RepairItemViewSet(viewsets.ModelViewSet):
    queryset = RepairItem.objects.all()
    serializer_class = RepairItemSerializer


class InvoiceViewSet(viewsets.ModelViewSet):
    queryset = Invoice.objects.all()
    serializer_class = InvoiceSerializer

    def create(self, request, *args, **kwargs):

        vehicle_id = request.data.get("vehicle")
        labor_charge = Decimal(
            request.data.get("labor_charge", 0)
        )

        vehicle = Vehicle.objects.get(id=vehicle_id)

        subtotal = Decimal("0")

        issues = Issue.objects.filter(
            vehicle=vehicle
        )

        for issue in issues:

            repair_items = RepairItem.objects.filter(
                issue=issue
            )

            for item in repair_items:

                component = item.component

                if item.action_type == "NEW":
                    price = component.purchase_price
                else:
                    price = component.repair_price

                subtotal += (
                    price * item.quantity
                )

        total_amount = subtotal + labor_charge

        invoice = Invoice.objects.create(
            vehicle=vehicle,
            subtotal=subtotal,
            labor_charge=labor_charge,
            total_amount=total_amount,
            payment_status="PENDING"
        )

        serializer = self.get_serializer(invoice)

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    @action(detail=True, methods=['post'])
    def pay(self, request, pk=None):

        invoice = self.get_object()

        invoice.payment_status = "PAID"
        invoice.save()

        return Response({
            "message": "Payment successful",
            "invoice_id": invoice.id,
            "payment_status": invoice.payment_status,
            "amount_paid": invoice.total_amount
        })
@api_view(['GET'])
def revenue_summary(request):

        today = timezone.now().date()

        daily = Invoice.objects.filter(
            payment_status="PAID",
            created_at__date=today
        ).aggregate(total=Sum('total_amount'))

        monthly = Invoice.objects.filter(
            payment_status="PAID",
            created_at__year=today.year,
            created_at__month=today.month
        ).aggregate(total=Sum('total_amount'))

        yearly = Invoice.objects.filter(
            payment_status="PAID",
            created_at__year=today.year
        ).aggregate(total=Sum('total_amount'))

        return Response({
            "daily": daily['total'] or 0,
            "monthly": monthly['total'] or 0,
            "yearly": yearly['total'] or 0
        })    

@api_view(["POST"])
def login_view(request):

    username = request.data.get("username")
    password = request.data.get("password")

    user = authenticate(
        username=username,
        password=password
    )

    if user:
        return Response({
            "success": True,
            "username": user.username
        })

    return Response(
        {"success": False},
        status=status.HTTP_401_UNAUTHORIZED
    )