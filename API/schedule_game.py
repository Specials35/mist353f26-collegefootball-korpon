from get_db_connection import get_db_connection


def schedule_game(home_team_id: int, away_team_id: int, game_date: str,
                  game_start_time: str, stadium_id: int):
    if home_team_id == away_team_id:
        raise ValueError("Choose two different teams.")
    connection = get_db_connection()
    cursor = connection.cursor(as_dict=True)
    try:
        cursor.execute(
            """insert into Game (HomeTeamID, AwayTeamID, GameDate, GameTime, StadiumID)
               values (%s, %s, %s, %s, %s);
               select cast(scope_identity() as int) as GameID;""",
            (home_team_id, away_team_id, game_date, game_start_time, stadium_id),
        )
        row = cursor.fetchone()
        connection.commit()
        return {"gameID": row["GameID"], "message": "Game scheduled successfully."}
    except Exception:
        connection.rollback()
        raise
    finally:
        cursor.close()
        connection.close()
