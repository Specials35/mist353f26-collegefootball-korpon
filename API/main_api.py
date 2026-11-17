from fastapi import FASTAPI
from get_all_teams_by_conference import get_all_teams_by_conference

app = FASTAPI()

@app.get("/api/teams")
def get_teams(conference: str):
    teams = get_all_teams_by_conference(conference)


    return {"teams": teams}

# run uvicorn main_api:app
# should show a website with a message "Hello, World!" at http://localhost
