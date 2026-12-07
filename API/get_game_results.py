from get_db_connection import get_db_connection


def get_game_results(team_id: int):
    connection = get_db_connection()
    cursor = connection.cursor(as_dict=True)
    try:
        cursor.execute(
            """select G.GameID, G.GameDate, G.GameTime,
                      HT.UniversityName as HomeUniversity, HT.TeamName as HomeTeam, G.HomeScore,
                      AT.UniversityName as AwayUniversity, AT.TeamName as AwayTeam, G.AwayScore,
                      coalesce(WT.TeamName, 'Tie') as Winner,
                      abs(G.HomeScore - G.AwayScore) as WinningMargin,
                      S.StadiumName, S.StadiumCity, S.StadiumState
               from Game G
               inner join Team HT on G.HomeTeamID = HT.TeamID
               inner join Team AT on G.AwayTeamID = AT.TeamID
               inner join Stadium S on G.StadiumID = S.StadiumID
               left join Team WT on G.WinnerTeamID = WT.TeamID
               where G.HomeScore is not null and G.AwayScore is not null
                 and (G.HomeTeamID = %s or G.AwayTeamID = %s)
               order by G.GameDate desc, G.GameTime desc""",
            (team_id, team_id),
        )
        return cursor.fetchall()
    finally:
        cursor.close()
        connection.close()
