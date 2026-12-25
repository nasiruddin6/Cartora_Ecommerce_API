"""Text for the About, FAQ and policy pages."""

from .sample_data import FAQS  # noqa: F401  (re-exported for the FAQ page)

POLICIES = {
    'terms': {
        'title': 'Terms of Service',
        'intro': 'These terms apply when you browse, buy from or sell on Cartora. By using Cartora you agree to them.',
        'sections': [
            ('Your account', ['Give accurate details when you sign up and keep your password private. You are responsible for what happens under your account.',
                              'You must verify your email before you can sign in.']),
            ('Buying', ['Each product is sold by the vendor who lists it. Cartora runs the marketplace.',
                        'Prices are shown before you place an order. With cash on delivery, you pay when the order arrives.']),
            ('Vendors', ['A shop sells only after an admin approves it. Vendors must describe their products honestly and can only manage their own products and orders.']),
            ('Acceptable use', ['Do not misuse Cartora: no fraud, harassment, fake reviews, or attempts to break or overload the site.']),
            ('Changes', ['We may update these terms. When we do, we will change this page and tell you about important changes.']),
        ],
    },
    'privacy': {
        'title': 'Privacy Policy',
        'intro': 'This policy explains what personal data Cartora collects, why, and the choices you have.',
        'sections': [
            ('What we collect', ['Account details such as your name, email and phone, the delivery address on your orders, your reviews and your wishlist.']),
            ('Why we use it', ['To run your account, deliver orders, prevent fraud and answer support requests.']),
            ('Payments', ['Cartora does not store card numbers or security codes.']),
            ('Sharing', ['Vendors receive the details they need to deliver your order: your name, phone and address. We do not sell your personal data.']),
            ('Your choices', ['You can update your profile at any time and delete your account from your profile page.']),
            ('Contact', ['Questions about your data can be sent to our support email.']),
        ],
    },
    'returns': {
        'title': 'Return Policy',
        'intro': 'This policy explains when you can return an item bought on Cartora and how refunds work.',
        'sections': [
            ('Return period', ['Ask for a return within 3 days of delivery by contacting support with your order number.']),
            ('Condition of returned items', ['Items must be unused, unwashed and unaltered, with all original tags and packaging.']),
            ('Items that cannot be returned', ['Intimates and swimwear, jewelry, beauty and personal care products, and custom or personalized items, unless they arrive damaged or wrong.']),
            ('Refunds', ['Refunds are made after the vendor receives and checks the item.']),
            ('Damaged or wrong items', ['Report a damaged, faulty or wrong item within 24 hours of delivery, with photos, so we can help quickly.']),
        ],
    },
    'cookies': {
        'title': 'Cookie Policy',
        'intro': 'This policy explains which cookies Cartora sets and why. Cartora does not use advertising or tracking cookies.',
        'sections': [
            ('Cookies we set', ['sessionid keeps you signed in. It is removed when you sign out or when it expires.',
                                'csrftoken protects the forms on the site from being sent by other websites.']),
            ('Where your data is kept', ['Your cart, wishlist, orders and profile are stored on Cartora’s server with your account, not in your browser.']),
            ('No tracking', ['Cartora does not set advertising, analytics or third-party tracking cookies.']),
            ('Your choices', ['You can delete cookies in your browser settings. Deleting them signs you out.']),
            ('Changes', ['We will update this page before Cartora uses any new cookie.']),
        ],
    },
}
