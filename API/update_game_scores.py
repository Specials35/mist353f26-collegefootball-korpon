from get_db_connection import get_db_connection


def update_game_scores(game_id: int, home_score: int, away_score: int):
    connection = get_db_connection()
    cursor = connection.cursor(as_dict=True)
    try:
        cursor.execute(
            """update Game
               set HomeScore = %s, AwayScore = %s,
                   WinnerTeamID = case when %s > %s then HomeTeamID
                                       when %s > %s then AwayTeamID else null end
               where GameID = %s""",
            (home_score, away_score, home_score, away_score,
             away_score, home_score, game_id),
        )
        if cursor.rowcount == 0:
            raise ValueError(f"Game {game_id} was not found.")
        connection.commit()
        return {
            "status_message": "Game updated successfully.",
            "GameID": game_id,
            "HomeScore": home_score,
            "AwayScore": away_score,
        }
    except Exception:
        connection.rollback()
        raise
    finally:
        cursor.close()
        connection.close()
