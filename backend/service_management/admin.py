from django.contrib import admin
from .models import (
    Component,
    Vehicle,
    Issue,
    RepairItem,
    Invoice
)

admin.site.register(Component)
admin.site.register(Vehicle)
admin.site.register(Issue)
admin.site.register(RepairItem)
admin.site.register(Invoice)
