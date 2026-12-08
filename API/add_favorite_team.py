from get_db_connection import get_db_connection



def add_favorite_team(app_user_id: int, team_id: int):
    connection = get_db_connection()
    cursor = connection.cursor()
    try:
        cursor.execute(
            """if not exists (select 1 from AppUserTeam where AppUserID = %s and TeamID = %s)
               insert into AppUserTeam (AppUserID, TeamID) values (%s, %s)""",
            (app_user_id, team_id, app_user_id, team_id),
        )
        connection.commit()
        return {"AppUserID": app_user_id, "TeamID": team_id}
    except Exception:
        connection.rollback()
        raise
    finally:
        cursor.close()
        connection.close()
