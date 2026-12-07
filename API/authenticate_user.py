from get_db_connection import get_db_connection
from fastapi import HTTPException


def authenticate_user(app_user_email: str, app_user_password: str):
    connection = get_db_connection()
    cursor = connection.cursor(as_dict=True)
    try:
        cursor.execute(
            """select AppUserID, FirstName, LastName, AppUserEmail, AppUserRole
               from AppUser where AppUserEmail = %s and AppUserPassword = %s""",
            (app_user_email.strip(), app_user_password),
        )
        user = cursor.fetchone()
        if user is None:
            raise HTTPException(status_code=401, detail="Email or password is incorrect.")
        return user
    finally:
        cursor.close()
        connection.close()
