
-- 1. Actions for WeeklyPredictionResults 
-- declare @StartDate Date;

-- select U.AppUserID, U.UserName, U.FirstName, U.LastName, W.AppUserEmail, max(WPR.NumberofCorrectPredictions)
-- from WeeklyPredictionResults WPR inner join AppUser U
-- on WPR.AppUserID = U.AppUserID
-- where WPR.WeekEndingDate = @StartDate
-- -- where getdate() between WPR.StartDate and dateadd(day, 6, WPR.StartDate)
-- group by U.AppUserID, U.FirstName, U.LastName, U.AppUserEmail;

-- stored proc 
-- SQL + Transact-SQL


/*
go 

create or alter procedure procScheduleGame
(
    -- @ Symbol to differentiate between a parameter and a column name.
    @homeTeamID int,
    @awayTeamID int,
    @gameDate date,
    @gameStartTime time,
    @stadiumID int,
    @gameID int output,
    @message nvarchar(1000) output
)
as
begin

begin try 
    insert into Game (HomeTeamID, AwayTeamID, GameDate, gametime, StadiumID)
    values (@homeTeamID, @awayTeamID, @gameDate, @gameStartTime, @stadiumID);

    set @gameID = SCOPE_IDENTITY();
    set @message = 'Game scheduled successfully';

end try

    begin catch 
    if error_message() like '%UQ[_]Game%'
    begin 
    set @message = 'Error: A game is already scheduled for this date and time.';
    set @gameID = -1;

end catch

end;

*/


-- Create procedure for Update GameScores and ensure it works for tuesday 
-- create or alter procedure procUpdateGameScores
-- (
--     -- @ Symbol to differentiate between a parameter and a column name.
--     @homeScore int,
--     @awayScore int,
--     @gameID int
-- )
-- as
-- begin

--     update Game
--     set HomeScore = @homeScore,
--         AwayScore = @awayScore
--     where GameID = @gameID;

--     print 'Game scores updated successfully';

-- end;

-- exec procUpdateGameScores
--     @homeScore = 35,
--     @awayScore = 21,
--     @gameID = 1;



/*
declare @gameID int;
execute procScheduleGame @homeTeamID = 1, @awayTeamID = 2, @gameDate = '2026-11-14', @gameStartTime = '19:00:00', @stadiumID = 1, @gameID = @gameID output;
print @gameID;
*/

-- execute procGetAllTeamsInAConference @ConferenceName = 'Big 12';
-- go

-- -- Optionality for user input.
-- create or alter procedure procGetAllTeamsByConference
-- (
--     @ConferenceName nvarchar(50) = null
-- )
-- as
-- begin 
--     select ConferenceName, UniversityName, TeamName
--     from Conference C inner join Team T 
--     on T.ConferenceID = C.ConferenceID
--     --where c.ConferenceName = @ConferenceName;
--     where ConferenceName = ISNULL(@ConferenceName, ConferenceName);
--     end;


--    execute procGetAllTeamsByConference @ConferenceName = 'Big 12';
--    execute procGetAllTeamsByConference





/*
-- RemoveFavoriteTeam
create or alter procedure procRemoveFavoriteTeam
(
	@appUserID int, @teamID int
)
as
begin

	delete from AppUserTeam
	where AppUserID = @appUserID and TeamID = @teamID;
end;

*/
/*
execute procRemoveFavoriteTeam @appUserID = 1, @teamID = 1;
select * from AppUserTeam where AppUserID = 1;
*/

/*

declare @gameID int, @message nvarchar(1000);
execute procScheduleGame @homeTeamID = 5, @awayTeamID = 6, @gameDate = '2026-12-14', @gameStartTime = '19:00:00',
 @stadiumID = 1, @gameID = @gameID output, @message = @message output;

 print @gameID;
 print @message;

 select * from Team;
 select * from Game; 

 */

-- execute procRemoveFavoriteTeam @AppUserID = 1, @TeamID = 1;

-- GetGameResults



/*

-- GetTeamSchedule
create or alter procedure procGetTeamSchedule
(
	@teamID int
)
as
begin
		-- view every game from the selected team's side
		select G.GameID, G.GameDate, G.GameTime,
			case when G.HomeTeamID = @teamID then 'Home' else 'Away' end as HomeAway,
			OT.UniversityName as OpponentUniversity, OT.TeamName as OpponentTeam,
			S.StadiumName, S.StadiumCity, S.StadiumState,
			case when G.HomeTeamID = @teamID then G.HomeScore else G.AwayScore end as TeamScore,
			case when G.HomeTeamID = @teamID then G.AwayScore else G.HomeScore end as OpponentScore
		from Game G
			inner join Team OT on OT.TeamID =
				case when G.HomeTeamID = @teamID then G.AwayTeamID else G.HomeTeamID end
			inner join Stadium S on G.StadiumID = S.StadiumID
		where (G.HomeTeamID = @teamID or G.AwayTeamID = @teamID)
	    order by GameDate, GameTime;
end;

*/
/*
execute procGetTeamSchedule @teamID = 1;
*/


/*
create or alter procedure procGetGameResults
(
	@teamID int = null			-- null = all teams
)
as
begin

	select G.GameID, G.GameDate, G.GameTime,
		HT.UniversityName as HomeUniversity, HT.TeamName as HomeTeam, G.HomeScore,
		AwT.UniversityName as AwayUniversity, AwT.TeamName as AwayTeam, G.AwayScore,
		isnull(WT.TeamName, 'Tie') as Winner,
		abs(G.HomeScore - G.AwayScore) as WinningMargin,
		S.StadiumName, S.StadiumCity, S.StadiumState
	from Game G
		inner join Team HT on G.HomeTeamID = HT.TeamID
		inner join Team AwT on G.AwayTeamID = AwT.TeamID
		inner join Stadium S on G.StadiumID = S.StadiumID
		left join Team WT on G.WinnerTeamID = WT.TeamID
	where G.HomeScore is not null	-- completed games only
		and G.AwayScore is not null
		and (@teamID is null or G.HomeTeamID = @teamID or G.AwayTeamID = @teamID)
	order by G.GameDate desc, G.GameTime desc;
end;

*/
/*
execute procGetGameResults;					-- all teams, current season
execute procGetGameResults @teamID = 1;			-- one team, current season
*/


/*
-- GetFavoriteTeams (UI: show which teams a user follows)
create or alter procedure procGetFavoriteTeams
(
	@appUserID int
)
as
begin
	select T.TeamID, T.UniversityName, T.TeamName, C.ConferenceName
	from AppUserTeam AUT
		inner join Team T on AUT.TeamID = T.TeamID
		inner join Conference C on T.ConferenceID = C.ConferenceID
	where AUT.AppUserID = @appUserID
	order by T.UniversityName;
end;

*/
/*
execute procGetFavoriteTeams @appUserID = 1;
*/

/*
-- AddFavoriteTeam (InterestedIn)
create or alter procedure procAddFavoriteTeam
(
	@appUserID int, @teamID int
)
as
begin
	-- already a favorite: nothing to do
	if exists (select 1 from AppUserTeam where AppUserID = @appUserID and TeamID = @teamID)
	begin
		return;
	end;

	insert into AppUserTeam (AppUserID, TeamID)
	values (@appUserID, @teamID);
end;

*/

/*
execute procAddFavoriteTeam @appUserID = 1, @teamID = 1;
select * from AppUserTeam where AppUserID = 1;
*/

-- RegisterUser
create or alter procedure procRegisterUser
(
	@firstName nvarchar(50), @lastName nvarchar(50),
	@appUserEmail nvarchar(50), @appUserPassword nvarchar(50),
	@appUserRole nvarchar(50) = 'User', @appUserID int output
)
as
begin
	insert into AppUser (FirstName, LastName, AppUserEmail, AppUserPassword, AppUserRole)
	values (trim(@firstName), trim(@lastName), trim(@appUserEmail), @appUserPassword, @appUserRole);

	set @appUserID = SCOPE_IDENTITY();
end;
/*
declare @appUserID int;
execute procRegisterUser @firstName = 'Pat', @lastName = 'Smith',
	@appUserEmail = 'pat.smith@example.com', @appUserPassword = 'Passw0rd!',
	@appUserID = @appUserID output;
print @appUserID;
*/

go

/*
-- AuthenticateUser
create or alter procedure procAuthenticateUser
(
	@appUserEmail nvarchar(50), @appUserPassword nvarchar(50)
)
as
begin
	select AppUserID, FirstName, LastName, AppUserEmail, AppUserRole
	from AppUser
	where AppUserEmail = @appUserEmail;
end;

*/
/*
execute procAuthenticateUser @appUserEmail = 'pat.smith@example.com', @appUserPassword = 'Passw0rd!';
*/
