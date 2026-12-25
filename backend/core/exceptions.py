from rest_framework.views import exception_handler


def api_exception_handler(exc, context):
    """Give every API error the same shape: {"error": {"status", "message", "details"}}."""
    response = exception_handler(exc, context)
    if response is None:
        return None

    data = response.data
    if isinstance(data, dict) and set(data) == {'detail'}:
        message, details = str(data['detail']), None
    else:
        message, details = 'Some fields are not valid.', data

    response.data = {
        'error': {
            'status': response.status_code,
            'message': message,
            'details': details,
        }
    }
    return response
