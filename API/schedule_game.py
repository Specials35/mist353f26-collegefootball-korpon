import pymssql
import datetime 



from get_db_connection import get_db_connection


def schedule_game(homeTeamID:int, awayTeamID:int, gameDate:datetime.date, gameStartTime:datetime.time):

    conneciton = get_db_connection()
    cursor = conneciton.cursor(as_dict=True)

    cursor.execute
    ("execute procScheduleGame @HomeTeamID = %s, @AwayTeamID = %s, @GameDate = %s, @GameStartTime = %s",
     "select @gameID as gameID, @message as message;",
     (homeTeamID, awayTeamID, gameDate, gameStartTime, stadiumID)) 

    result = cursor.fetchone() # Fetch the first row of the result set 
    conneciton.commit() # Commit the transaction to the database
    cursor.close() # Close the cursor
    conneciton.close() # Close the database connection
    return {"gameID": result["gameID"], "message": result["message"]} # Return the result as a dictionary