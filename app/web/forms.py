from django import forms
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from phonenumber_field.formfields import PhoneNumberField

from app.orders.models import Order
from app.vendors.models import Vendor

User = get_user_model()


class LoginForm(forms.Form):
    email = forms.EmailField(widget=forms.EmailInput(attrs={'autocomplete': 'email', 'placeholder': 'you@example.com'}))
    password = forms.CharField(widget=forms.PasswordInput(attrs={'autocomplete': 'current-password'}))


class RegisterForm(forms.Form):
    ROLE_CHOICES = [('customer', 'Customer: I want to shop'), ('vendor', 'Vendor: I want to sell')]

    first_name = forms.CharField(max_length=150)
    last_name = forms.CharField(max_length=150, required=False)
    email = forms.EmailField(widget=forms.EmailInput(attrs={'autocomplete': 'email'}))
    password = forms.CharField(widget=forms.PasswordInput(attrs={'autocomplete': 'new-password'}),
                               help_text='At least 8 characters; not too common or all numbers.')
    password_confirm = forms.CharField(label='Confirm password', widget=forms.PasswordInput(attrs={'autocomplete': 'new-password'}))
    role = forms.ChoiceField(choices=ROLE_CHOICES, widget=forms.RadioSelect, initial='customer')
    accept_terms = forms.BooleanField(label='I agree to the Terms of Service and Privacy Policy')

    def clean_email(self):
        email = self.cleaned_data['email'].lower()
        if User.objects.filter(email__iexact=email).exists():
            raise forms.ValidationError('An account with this email already exists. Sign in instead.')
        return email

    def clean(self):
        data = super().clean()
        password, confirm = data.get('password'), data.get('password_confirm')
        if password and confirm and password != confirm:
            self.add_error('password_confirm', 'The passwords do not match.')
        if password and data.get('email'):
            try:
                validate_password(password, User(email=data['email'], first_name=data.get('first_name', '')))
            except forms.ValidationError as exc:
                self.add_error('password', exc)
        return data


class CodeForm(forms.Form):
    code = forms.RegexField(
        regex=r'^\d{6}$', max_length=6, label='6-digit code',
        error_messages={'invalid': 'Enter the 6-digit code from the email.'},
        widget=forms.TextInput(attrs={'inputmode': 'numeric', 'autocomplete': 'one-time-code', 'class': 'otp-input', 'maxlength': 6}),
    )


class EmailForm(forms.Form):
    email = forms.EmailField(widget=forms.EmailInput(attrs={'autocomplete': 'email'}))


class ResetPasswordForm(CodeForm):
    new_password = forms.CharField(widget=forms.PasswordInput(attrs={'autocomplete': 'new-password'}))
    new_password_confirm = forms.CharField(label='Confirm new password', widget=forms.PasswordInput(attrs={'autocomplete': 'new-password'}))

    def __init__(self, *args, user=None, **kwargs):
        self.user = user
        super().__init__(*args, **kwargs)

    def clean(self):
        data = super().clean()
        password = data.get('new_password')
        if password and password != data.get('new_password_confirm'):
            self.add_error('new_password_confirm', 'The passwords do not match.')
        elif password:
            try:
                validate_password(password, self.user)
            except forms.ValidationError as exc:
                self.add_error('new_password', exc)
        return data


class CheckoutForm(forms.ModelForm):
    PAYMENT_CHOICES = [('cod', 'Cash on delivery')]

    phone = PhoneNumberField(help_text='Include the country code, e.g. +8801711111111.')
    delivery_method = forms.ChoiceField(choices=Order.Delivery.choices, widget=forms.RadioSelect, initial=Order.Delivery.DELIVERY)
    payment_method = forms.ChoiceField(choices=PAYMENT_CHOICES, widget=forms.RadioSelect, initial='cod')

    class Meta:
        model = Order
        fields = ['full_name', 'phone', 'delivery_method', 'address_line', 'city', 'postal_code', 'country', 'notes']
        labels = {'address_line': 'Address'}
        widgets = {'notes': forms.Textarea(attrs={'rows': 3, 'placeholder': 'Anything the vendor should know (optional)'})}

    def clean(self):
        data = super().clean()
        if data.get('delivery_method') == Order.Delivery.DELIVERY:
            for field in ('address_line', 'city'):
                if not (data.get(field) or '').strip():
                    self.add_error(field, 'Needed for home delivery.')
        return data


class ProfileForm(forms.ModelForm):
    phone = PhoneNumberField(required=False, help_text='Include the country code, e.g. +8801711111111.')

    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'phone', 'avatar']

    def clean_avatar(self):
        avatar = self.cleaned_data.get('avatar')
        if avatar and hasattr(avatar, 'size') and avatar.size > 3 * 1024 * 1024:
            raise forms.ValidationError('A photo can be at most 3 MB.')
        return avatar


class ReviewForm(forms.Form):
    rating = forms.TypedChoiceField(choices=[(i, f'{i} star{"s" if i > 1 else ""}') for i in range(5, 0, -1)], coerce=int, widget=forms.RadioSelect)
    title = forms.CharField(max_length=120, required=False)
    comment = forms.CharField(max_length=2000, required=False, widget=forms.Textarea(attrs={'rows': 4}))


class ShopForm(forms.ModelForm):
    phone = PhoneNumberField(required=False, help_text='Include the country code, e.g. +8801711111111.')

    class Meta:
        model = Vendor
        fields = ['shop_name', 'description', 'logo', 'phone', 'address', 'city']
        widgets = {'description': forms.Textarea(attrs={'rows': 4})}
