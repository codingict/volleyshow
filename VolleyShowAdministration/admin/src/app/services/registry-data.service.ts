import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { isDevMode} from '@angular/core';
import { map, catchError } from 'rxjs/operators';
import { AppComponent } from '../app.component';

@Injectable({
  providedIn: 'root'
})
export class RegistryDataService {
    //TODO: [DP] to put in config file
    private base_url="/volleyshow";
    //TODO: [DP] to re-check
    private httpClient:HttpClient;
  
    constructor(private http:HttpClient) {
      this.httpClient = this.http;
  
      if(isDevMode()){
        this.base_url="http://localhost:8888/volleyshow";
        //this.base_url="http://192.168.1.51:8888/volleyshow";
      }
  
      console.log("🌟 RegistryDataService instanciated"); //TODO: Remove this debug comment
    }
  
    /**
     * Probably we'll not use this one
     */
    //TODO: check if needed
    getCompetitionsTeamsPlayers() {
      console.log("Getting registry data");

      this.httpClient
        .get(this.base_url + "/getCompetitionsTeamsPlayers")
        .subscribe((result: any) => {
          console.log("/getCompetitionsTeamsPlayers result", result);
        });

    }


    getCompetitions(): Observable<any[]> {
      const url = `${this.base_url}/getCompetitionsTeamsPlayers`;
  
      // Perform the API call and map the response
      return this.http.get<any[]>(url).pipe(
        map((response: any[]) => {
          console.log(">>> Response ",response);
          // Process the response to isolate competitions
          const modifiedData = this.extractCompetitionNames(response);
          console.log(">>> Modified response ",modifiedData);
          return modifiedData;
        })
      );
    }

    private extractCompetitionNames(response: any): any[] {
      // Check if the "competitions" key exists in the response
      if (response && Array.isArray(response.competitions)) {
        // Use map to extract the "name" property of each competition
        return response.competitions.map((competition: {name:string, teams:any[]}) => ({id: competition.name, name : competition.name}) );
      } else {
        // Handle the case where the response format is not as expected
        return [];
      }
    }


    // Get teams by competition ID
    getTeamsByCompetition(competitionId: string): Observable<any[]> {
      const url = `${this.base_url}/getCompetitionsTeamsPlayers`;
  
      // Perform the API call and map the response
      return this.http.get<any[]>(url).pipe(
        map((response) => {
          const modifiedData = this.extractTeamsByCompetition(response, competitionId);
          console.log(">>> Modified data: ", modifiedData);
          return modifiedData;
        })
      );
    }

    private extractTeamsByCompetition(apiResponse: any, competitionId: string): any[] {
      const teamsResult = { teams: [] };
  
      // Find the competition with the matching ID
      console.log(">>> apiResponse.competitions", apiResponse.competitions);

        // Filter the teams that match the given competition ID
        const filteredTeams = apiResponse.competitions.find((competition: { name: string; }) => competition.name === competitionId).teams
        .map((team: { name: any; id: any; }) => ({
          name: team.name,
          id: team.id,
        }));

  
        teamsResult.teams = filteredTeams;
      return teamsResult.teams;
    }

    // Method to get players by team ID
    getPlayersByTeam(teamId: string): Observable < any[] > {
      const url = `${this.base_url}/getCompetitionsTeamsPlayers`;

     // return this.http.get < any[] > (url);


      return this.http.get<any[]>(url).pipe(
        map((data : any) => {
          // Find the competition with the matching teamId
          // Filter the teams that match the given competition ID
          //TODO: Probly it can be optimized
          const selectedTeam = data.competitions.find(
            (competition: { name: string; teams : [ id : string ]}) => competition.teams.find(
              (team : any) => team.id == teamId
            )
            ).teams.find(
              (team : any) => team.id == teamId
            )

            return selectedTeam ? selectedTeam.players : [];
        })
      );


    }

    refreshTeamsAndPlayersImages(data: Array<{ type: string, id: string, registry: string }>): Observable<string> {
      // console.log("Service refresh", data);
      var requests : any[] = [];
      
      // Map each object to an HTTP request
      requests = data.map(item => {
        const url = this.base_url + `/getImage?type=${item.type}&id=${item.id}&registry=${item.registry}&onlyDownload=true`;
        return this.http.get(url, { responseType: 'text' }).pipe(
          map(response => ({ success: true })),
          catchError(() => of({ success: false }))  // Handling errors per request
        );
      });
      

      // console.log("Service requests", requests);
  
      // Use forkJoin to execute all requests in parallel and wait for all of them to complete
      return forkJoin(requests).pipe(
        map(results => {
          // Count the number of successful responses
          const successfulResponses = results.filter(result => result.success).length;
          // return `${successfulResponses} out of ${data.length} images were successfully refreshed`;
          return `${successfulResponses} images processed`;
        })
      );
    }

}