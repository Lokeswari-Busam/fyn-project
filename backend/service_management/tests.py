from decimal import Decimal

from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework import status

from .models import Component, Vehicle, Issue, RepairItem, Invoice


# ─────────────────────────────────────────────────────────────────────────────
# MODEL TESTS
# ─────────────────────────────────────────────────────────────────────────────

class ComponentModelTest(TestCase):

    def setUp(self):
        self.component = Component.objects.create(
            name='Brake Pad',
            description='Front brake pad',
            purchase_price=Decimal('500.00'),
            repair_price=Decimal('200.00'),
        )

    def test_component_creation(self):
        """Component fields are stored correctly."""
        self.assertEqual(self.component.name, 'Brake Pad')
        self.assertEqual(self.component.purchase_price, Decimal('500.00'))
        self.assertEqual(self.component.repair_price, Decimal('200.00'))

    def test_component_str_representation(self):
        """Component __str__ returns the component name."""
        self.assertEqual(str(self.component), 'Brake Pad')


class VehicleModelTest(TestCase):

    def setUp(self):
        self.vehicle = Vehicle.objects.create(
            vehicle_number='TN01AB1234',
            owner_name='John Doe',
            vehicle_type='Car',
            status='Pending',
        )

    def test_vehicle_creation(self):
        """Vehicle fields are stored correctly."""
        self.assertEqual(self.vehicle.vehicle_number, 'TN01AB1234')
        self.assertEqual(self.vehicle.owner_name, 'John Doe')
        self.assertEqual(self.vehicle.vehicle_type, 'Car')
        self.assertEqual(self.vehicle.status, 'Pending')

    def test_vehicle_str_representation(self):
        """Vehicle __str__ returns the vehicle number."""
        self.assertEqual(str(self.vehicle), 'TN01AB1234')


class IssueModelTest(TestCase):

    def setUp(self):
        self.vehicle = Vehicle.objects.create(
            vehicle_number='KA05CD5678',
            owner_name='Jane Smith',
            vehicle_type='Bike',
        )
        self.issue = Issue.objects.create(
            vehicle=self.vehicle,
            title='Engine Noise',
            description='Knocking sound from engine',
        )

    def test_issue_creation(self):
        """Issue fields are stored correctly and FK to Vehicle is set."""
        self.assertEqual(self.issue.title, 'Engine Noise')
        self.assertEqual(self.issue.vehicle, self.vehicle)
        self.assertEqual(self.issue.description, 'Knocking sound from engine')

    def test_issue_str_representation(self):
        """Issue __str__ returns the issue title."""
        self.assertEqual(str(self.issue), 'Engine Noise')


class RepairItemModelTest(TestCase):

    def setUp(self):
        self.component = Component.objects.create(
            name='Engine Oil',
            purchase_price=Decimal('800.00'),
            repair_price=Decimal('150.00'),
        )
        self.vehicle = Vehicle.objects.create(
            vehicle_number='MH12EF9012',
            owner_name='Bob Johnson',
            vehicle_type='Truck',
        )
        self.issue = Issue.objects.create(
            vehicle=self.vehicle,
            title='Oil Leak',
            description='Oil leaking from engine',
        )
        self.repair_item = RepairItem.objects.create(
            issue=self.issue,
            component=self.component,
            action_type='NEW',
            quantity=1,
        )

    def test_repair_item_creation(self):
        """RepairItem fields are stored correctly with correct FKs."""
        self.assertEqual(self.repair_item.issue, self.issue)
        self.assertEqual(self.repair_item.component, self.component)
        self.assertEqual(self.repair_item.action_type, 'NEW')
        self.assertEqual(self.repair_item.quantity, 1)

    def test_repair_item_str_representation(self):
        """RepairItem __str__ returns 'component name - action type'."""
        self.assertEqual(str(self.repair_item), 'Engine Oil - NEW')


class InvoiceModelTest(TestCase):

    def setUp(self):
        self.component = Component.objects.create(
            name='Tyre',
            purchase_price=Decimal('2000.00'),
            repair_price=Decimal('500.00'),
        )
        self.vehicle = Vehicle.objects.create(
            vehicle_number='DL03GH3456',
            owner_name='Alice Brown',
            vehicle_type='Car',
        )
        self.issue = Issue.objects.create(
            vehicle=self.vehicle,
            title='Flat Tyre',
            description='Front tyre needs replacement',
        )
        RepairItem.objects.create(
            issue=self.issue,
            component=self.component,
            action_type='NEW',
            quantity=2,
        )
        # Invoice.save() triggers calculate_total():
        #   subtotal    = 2000.00 × 2 = 4000.00
        #   total_amount = 4000.00 + 300.00 = 4300.00
        self.invoice = Invoice.objects.create(
            vehicle=self.vehicle,
            labor_charge=Decimal('300.00'),
        )

    def test_invoice_creation(self):
        """Invoice totals are auto-calculated and status defaults to PENDING."""
        self.assertEqual(self.invoice.vehicle, self.vehicle)
        self.assertEqual(self.invoice.labor_charge, Decimal('300.00'))
        self.assertEqual(self.invoice.subtotal, Decimal('4000.00'))
        self.assertEqual(self.invoice.total_amount, Decimal('4300.00'))
        self.assertEqual(self.invoice.payment_status, 'PENDING')

    def test_invoice_str_representation(self):
        """Invoice __str__ returns 'Invoice <id>'."""
        self.assertEqual(str(self.invoice), f'Invoice {self.invoice.id}')


# ─────────────────────────────────────────────────────────────────────────────
# API TESTS
# ─────────────────────────────────────────────────────────────────────────────

class ComponentAPITest(APITestCase):

    def setUp(self):
        self.user = User.objects.create_superuser(
            username='admin_comp', password='testpass123', email='comp@test.com'
        )
        self.client.force_authenticate(user=self.user)
        Component.objects.create(
            name='Air Filter',
            description='Engine air filter',
            purchase_price=Decimal('350.00'),
            repair_price=Decimal('100.00'),
        )

    def test_get_components_list_returns_200(self):
        """GET /api/components/ returns 200 and at least one record."""
        response = self.client.get('/api/components/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)

    def test_post_component_creates_component(self):
        """POST /api/components/ creates a new component and returns 201."""
        data = {
            'name': 'Clutch Plate',
            'description': 'Manual transmission clutch',
            'purchase_price': '1200.00',
            'repair_price': '400.00',
        }
        response = self.client.post('/api/components/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['name'], 'Clutch Plate')


class VehicleAPITest(APITestCase):

    def setUp(self):
        self.user = User.objects.create_superuser(
            username='admin_veh', password='testpass123', email='veh@test.com'
        )
        self.client.force_authenticate(user=self.user)
        Vehicle.objects.create(
            vehicle_number='TN01AB1234',
            owner_name='John Doe',
            vehicle_type='Car',
        )

    def test_get_vehicles_list_returns_200(self):
        """GET /api/vehicles/ returns 200 and at least one record."""
        response = self.client.get('/api/vehicles/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)

    def test_post_vehicle_creates_vehicle(self):
        """POST /api/vehicles/ creates a new vehicle and returns 201."""
        data = {
            'vehicle_number': 'AP09XY7890',
            'owner_name': 'Charlie Davis',
            'vehicle_type': 'SUV',
        }
        response = self.client.post('/api/vehicles/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['vehicle_number'], 'AP09XY7890')


class IssueAPITest(APITestCase):

    def setUp(self):
        self.user = User.objects.create_superuser(
            username='admin_issue', password='testpass123', email='issue@test.com'
        )
        self.client.force_authenticate(user=self.user)
        self.vehicle = Vehicle.objects.create(
            vehicle_number='MH12EF9012',
            owner_name='Bob Johnson',
            vehicle_type='Truck',
        )
        Issue.objects.create(
            vehicle=self.vehicle,
            title='Brake Failure',
            description='Brakes not responding',
        )

    def test_get_issues_list_returns_200(self):
        """GET /api/issues/ returns 200 and at least one record."""
        response = self.client.get('/api/issues/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)

    def test_post_issue_creates_issue(self):
        """POST /api/issues/ creates a new issue and returns 201."""
        data = {
            'vehicle': self.vehicle.id,
            'title': 'Clutch Problem',
            'description': 'Clutch slipping during acceleration',
        }
        response = self.client.post('/api/issues/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['title'], 'Clutch Problem')


class RepairItemAPITest(APITestCase):

    def setUp(self):
        self.user = User.objects.create_superuser(
            username='admin_repair', password='testpass123', email='repair@test.com'
        )
        self.client.force_authenticate(user=self.user)
        self.component = Component.objects.create(
            name='Spark Plug',
            purchase_price=Decimal('250.00'),
            repair_price=Decimal('80.00'),
        )
        self.vehicle = Vehicle.objects.create(
            vehicle_number='KA05CD5678',
            owner_name='Jane Smith',
            vehicle_type='Bike',
        )
        self.issue = Issue.objects.create(
            vehicle=self.vehicle,
            title='Ignition Issue',
            description='Car not starting',
        )
        RepairItem.objects.create(
            issue=self.issue,
            component=self.component,
            action_type='NEW',
            quantity=2,
        )

    def test_get_repair_items_list_returns_200(self):
        """GET /api/repair-items/ returns 200 and at least one record."""
        response = self.client.get('/api/repair-items/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)

    def test_post_repair_item_creates_repair_item(self):
        """POST /api/repair-items/ creates a new repair item and returns 201."""
        data = {
            'issue': self.issue.id,
            'component': self.component.id,
            'action_type': 'REPAIR',
            'quantity': 1,
        }
        response = self.client.post('/api/repair-items/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['action_type'], 'REPAIR')


class InvoiceAPITest(APITestCase):

    def setUp(self):
        self.user = User.objects.create_superuser(
            username='admin_inv', password='testpass123', email='inv@test.com'
        )
        self.client.force_authenticate(user=self.user)
        self.component = Component.objects.create(
            name='Battery',
            purchase_price=Decimal('3000.00'),
            repair_price=Decimal('500.00'),
        )
        self.vehicle = Vehicle.objects.create(
            vehicle_number='GJ06IJ1234',
            owner_name='David Lee',
            vehicle_type='Car',
        )
        self.issue = Issue.objects.create(
            vehicle=self.vehicle,
            title='Dead Battery',
            description='Battery not holding charge',
        )
        RepairItem.objects.create(
            issue=self.issue,
            component=self.component,
            action_type='NEW',
            quantity=1,
        )
        Invoice.objects.create(
            vehicle=self.vehicle,
            labor_charge=Decimal('200.00'),
        )

    def test_get_invoices_list_returns_200(self):
        """GET /api/invoices/ returns 200 and at least one record."""
        response = self.client.get('/api/invoices/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 1)

    def test_post_invoice_creates_invoice(self):
        """POST /api/invoices/ creates a new invoice and returns 201 with PENDING status."""
        data = {
            'vehicle': self.vehicle.id,
            'labor_charge': '150.00',
        }
        response = self.client.post('/api/invoices/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['payment_status'], 'PENDING')


# ─────────────────────────────────────────────────────────────────────────────
# CUSTOM API TESTS
# ─────────────────────────────────────────────────────────────────────────────

class RevenueAPITest(APITestCase):

    def setUp(self):
        self.user = User.objects.create_superuser(
            username='admin_rev', password='testpass123', email='rev@test.com'
        )
        self.client.force_authenticate(user=self.user)

    def test_revenue_endpoint_returns_200(self):
        """GET /api/revenue/ returns HTTP 200."""
        response = self.client.get('/api/revenue/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_revenue_response_contains_daily_key(self):
        """Revenue response includes a 'daily' key."""
        response = self.client.get('/api/revenue/')
        self.assertIn('daily', response.data)

    def test_revenue_response_contains_monthly_key(self):
        """Revenue response includes a 'monthly' key."""
        response = self.client.get('/api/revenue/')
        self.assertIn('monthly', response.data)

    def test_revenue_response_contains_yearly_key(self):
        """Revenue response includes a 'yearly' key."""
        response = self.client.get('/api/revenue/')
        self.assertIn('yearly', response.data)


class InvoicePayAPITest(APITestCase):

    def setUp(self):
        self.user = User.objects.create_superuser(
            username='admin_pay', password='testpass123', email='pay@test.com'
        )
        self.client.force_authenticate(user=self.user)
        self.vehicle = Vehicle.objects.create(
            vehicle_number='UP32MN9012',
            owner_name='Frank Miller',
            vehicle_type='SUV',
        )
        self.invoice = Invoice.objects.create(
            vehicle=self.vehicle,
            labor_charge=Decimal('500.00'),
        )

    def test_invoice_pay_endpoint_updates_status_to_paid(self):
        """POST /api/invoices/{id}/pay/ sets payment_status to PAID."""
        response = self.client.post(f'/api/invoices/{self.invoice.id}/pay/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.invoice.refresh_from_db()
        self.assertEqual(self.invoice.payment_status, 'PAID')


# ─────────────────────────────────────────────────────────────────────────────
# AUTHENTICATION TESTS
# ─────────────────────────────────────────────────────────────────────────────

class AuthenticationTest(APITestCase):

    def setUp(self):
        self.user = User.objects.create_superuser(
            username='admin', password='admin123', email='admin@test.com'
        )
        self.client.force_authenticate(user=self.user)

    def test_login_with_valid_credentials_returns_success(self):
        """POST /api/login/ with correct credentials returns success=True and username."""
        response = self.client.post(
            '/api/login/',
            {'username': 'admin', 'password': 'admin123'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertEqual(response.data['username'], 'admin')

    def test_login_with_invalid_credentials_returns_401(self):
        """POST /api/login/ with wrong password returns 401 and success=False."""
        response = self.client.post(
            '/api/login/',
            {'username': 'admin', 'password': 'wrongpassword'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertFalse(response.data['success'])


# ─────────────────────────────────────────────────────────────────────────────
# VALIDATION TESTS
# ─────────────────────────────────────────────────────────────────────────────

class ValidationTest(APITestCase):

    def setUp(self):
        self.user = User.objects.create_superuser(
            username='admin_val', password='testpass123', email='val@test.com'
        )
        self.client.force_authenticate(user=self.user)
        self.vehicle = Vehicle.objects.create(
            vehicle_number='RJ14KL5678',
            owner_name='Eve Wilson',
            vehicle_type='Bike',
        )

    def test_duplicate_vehicle_number_returns_400(self):
        """Creating a vehicle with an existing vehicle_number returns 400."""
        data = {
            'vehicle_number': 'RJ14KL5678',
            'owner_name': 'Duplicate Owner',
            'vehicle_type': 'Car',
        }
        response = self.client.post('/api/vehicles/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_component_without_name_returns_400(self):
        """Creating a component without the required 'name' field returns 400."""
        data = {
            'description': 'Missing required name field',
            'purchase_price': '100.00',
            'repair_price': '50.00',
        }
        response = self.client.post('/api/components/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('name', response.data)

    def test_invoice_payment_status_defaults_to_pending(self):
        """Newly created Invoice has payment_status = 'PENDING' by default."""
        invoice = Invoice.objects.create(
            vehicle=self.vehicle,
            labor_charge=Decimal('0.00'),
        )
        self.assertEqual(invoice.payment_status, 'PENDING')
