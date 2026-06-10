from rest_framework.routers import DefaultRouter
from django.urls import path

from .views import (
    ComponentViewSet,
    VehicleViewSet,
    IssueViewSet,
    RepairItemViewSet,
    InvoiceViewSet,
    revenue_summary,
    login_view
)

router = DefaultRouter()

router.register(r'components', ComponentViewSet)
router.register(r'vehicles', VehicleViewSet)
router.register(r'issues', IssueViewSet)
router.register(r'repair-items', RepairItemViewSet)
router.register(r'invoices', InvoiceViewSet)

urlpatterns = router.urls + [
    path('revenue/', revenue_summary, name='revenue_summary'),
    path("login/", login_view, name="login"),
]