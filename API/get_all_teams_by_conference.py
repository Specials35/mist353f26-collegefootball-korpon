from get_db_connection import get_db_connection


def get_all_teams_by_conference(conference: str = None):
    connection = get_db_connection()
    cursor = connection.cursor(as_dict=True)
    try:
        if conference:
            cursor.execute(
                """select T.TeamID, T.UniversityName, T.TeamName, C.ConferenceName,
                          T.StadiumID
                   from Team T inner join Conference C on T.ConferenceID = C.ConferenceID
                   where C.ConferenceName = %s order by T.UniversityName""",
                (conference,),
            )
        else:
            cursor.execute(
                """select T.TeamID, T.UniversityName, T.TeamName, C.ConferenceName,
                          T.StadiumID
                   from Team T inner join Conference C on T.ConferenceID = C.ConferenceID
                   order by C.ConferenceName, T.UniversityName"""
            )
        return cursor.fetchall()
    finally:
        cursor.close()
        connection.close()
