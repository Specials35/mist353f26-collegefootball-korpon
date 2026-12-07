from get_db_connection import get_db_connection


def register_user(first_name: str, last_name: str, app_user_email: str,
                  app_user_password: str, app_user_role: str = "User"):
    role = (app_user_role or "User").strip().title()
    if role not in ("User", "Admin"):
        raise ValueError("Account type must be User or Admin.")
    connection = get_db_connection()
    cursor = connection.cursor(as_dict=True)
    try:
        cursor.execute(
            """insert into AppUser (FirstName, LastName, AppUserEmail, AppUserPassword, AppUserRole)
               values (%s, %s, %s, %s, %s);
               select cast(scope_identity() as int) as AppUserID;""",
            (first_name.strip(), last_name.strip(), app_user_email.strip(), app_user_password, role),
        )
        row = cursor.fetchone()
        connection.commit()
        return {"AppUserID": row["AppUserID"]}
    except Exception:
        connection.rollback()
        raise
    finally:
        cursor.close()
        connection.close()
