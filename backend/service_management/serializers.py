from rest_framework import serializers
from .models import (
    Component,
    Vehicle,
    Issue,
    RepairItem,
    Invoice
)

class ComponentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Component
        fields = '__all__'


class VehicleSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vehicle
        fields = '__all__'


class IssueSerializer(serializers.ModelSerializer):
    class Meta:
        model = Issue
        fields = '__all__'


class RepairItemSerializer(serializers.ModelSerializer):

    issue_title = serializers.CharField(
        source="issue.title",
        read_only=True
    )

    component_name = serializers.CharField(
        source="component.name",
        read_only=True
    )

    class Meta:
        model = RepairItem
        fields = '__all__'


class InvoiceSerializer(serializers.ModelSerializer):

    vehicle_number = serializers.CharField(
        source='vehicle.vehicle_number',
        read_only=True
    )
    class Meta:
        model = Invoice
        fields = '__all__'