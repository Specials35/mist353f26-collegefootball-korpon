from get_db_connection import get_db_connection


def get_team_schedule(team_id: int, season_year: int = None, home_away: str = None):
    connection = get_db_connection()
    cursor = connection.cursor(as_dict=True)
    try:
        query = """select G.GameID, G.GameDate, G.GameTime,
                          case when G.HomeTeamID = %s then 'Home' else 'Away' end as HomeAway,
                          OT.UniversityName as OpponentUniversity, OT.TeamName as OpponentTeam,
                          S.StadiumName, S.StadiumCity, S.StadiumState,
                          case when G.HomeTeamID = %s then G.HomeScore else G.AwayScore end as TeamScore,
                          case when G.HomeTeamID = %s then G.AwayScore else G.HomeScore end as OpponentScore
                   from Game G
                   inner join Team OT on OT.TeamID = case when G.HomeTeamID = %s then G.AwayTeamID else G.HomeTeamID end
                   inner join Stadium S on G.StadiumID = S.StadiumID
                   where (G.HomeTeamID = %s or G.AwayTeamID = %s)"""
        params = [team_id, team_id, team_id, team_id, team_id, team_id]
        if season_year:
            query += " and year(G.GameDate) = %s"
            params.append(season_year)
        if home_away in ("Home", "Away"):
            query += " and case when G.HomeTeamID = %s then 'Home' else 'Away' end = %s"
            params.extend([team_id, home_away])
        query += " order by G.GameDate, G.GameTime"
        cursor.execute(query, tuple(params))
        return cursor.fetchall()
    finally:
        cursor.close()
        connection.close()
