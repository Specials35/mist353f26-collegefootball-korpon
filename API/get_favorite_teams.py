from get_db_connection import get_db_connection


def get_favorite_teams(app_user_id: int):
    connection = get_db_connection()
    cursor = connection.cursor(as_dict=True)
    try:
        cursor.execute(
            """select T.TeamID, T.UniversityName, T.TeamName, C.ConferenceName,
                      T.StadiumID
               from AppUserTeam F
               inner join Team T on F.TeamID = T.TeamID
               inner join Conference C on T.ConferenceID = C.ConferenceID
               where F.AppUserID = %s order by T.UniversityName""",
            (app_user_id,),
        )
        return cursor.fetchall()
    finally:
        cursor.close()
        connection.close()
