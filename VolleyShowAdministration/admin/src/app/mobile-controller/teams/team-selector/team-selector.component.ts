import { Component, OnInit, Input, EventEmitter, Output, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { RegistryDataService } from '../../../services/registry-data.service';
import { MatchInfoService } from '../../../services/match-info.service';
import { MatAccordion } from '@angular/material/expansion';


@Component({
  selector: 'app-team-selector',
  templateUrl: './team-selector.component.html',
  styleUrls: ['./team-selector.component.css']
})
export class TeamSelectorComponent implements OnInit {
  @Input() homeOrGuest: any;
  @Output() teamSelected = new EventEmitter<void>();
  @ViewChild(MatAccordion) accordion: MatAccordion | undefined;

  homeOrGuestKey : string = '';

  teamSelectionForm: FormGroup;
  competitions: any[] = []; // Store the competitions retrieved from the API
  teams: any[] = []; // Store the teams retrieved from the API
  players: any[] = []; // Store the players retrieved from the API

  matchInfo : any = {};

  constructor(private fb: FormBuilder, private registryDataService: RegistryDataService, private matchInfoService: MatchInfoService) {
    this.teamSelectionForm = this.fb.group({
      competition: null,
      team: null,
      player: null
    });
    console.log("🧩 Team Selector");
    

  }

  ngOnInit(): void {
    // Fetch the list of competitions when the component initializes
    this.registryDataService.getCompetitions().subscribe((competitions: any[]) => {
      this.competitions = competitions;
    });

    this.matchInfoService.getMatchInfoObservable().subscribe((matchInfo: any) => {
      console.log(">>> Update matchInfo ", matchInfo)
      this.matchInfo = matchInfo
    });

    this.homeOrGuestKey = (this.homeOrGuest == "Home")? "1" : "2" ;
  }

  onCompetitionSelected() {
    // Update the current matchinfo
    this.matchInfoService.getMatchInfoObservable().subscribe((matchInfo: any) => {
      console.log(">>> Update matchInfo ", matchInfo)
      this.matchInfo = matchInfo
    });

    // Fetch the list of teams based on the selected competition
    console.log(">>> Form representation: ",  this.teamSelectionForm);

    var selectedCompetitionId = this.teamSelectionForm.value.competition;
    console.log(">>> Competition selected: ", selectedCompetitionId);
    
    this.registryDataService.getTeamsByCompetition(selectedCompetitionId).subscribe((teams: any[]) => {
      this.teams = teams;
      console.log(">>> This.teams", this.teams);
    });
  }

  onTeamSelected() {
    // Fetch the list of players based on the selected team
    const selectedTeamId = this.teamSelectionForm.value.team;

    // this.matchInfo["teamid" +  this.homeOrGuestKey] = selectedTeamId; //TODO: check if we can use this teamid1 and teamid2
    this.matchInfo["teamLegaId" +  this.homeOrGuestKey] = selectedTeamId;
    this.matchInfo["teamid" +  this.homeOrGuestKey] = selectedTeamId;
    console.log(">>> Selected team with ID: ", selectedTeamId, " so that matchInfo is: ", this.matchInfo);

    this.matchInfo["teamname" + this.homeOrGuestKey] = this.teams.find((team) => team.id == selectedTeamId).name;
    if (this.matchInfo.override == undefined){
      this.matchInfo.override = {};
    }
    this.matchInfo.override["teamname" + this.homeOrGuestKey] = this.matchInfo["teamname" + this.homeOrGuestKey];

    this.matchInfoService.syncUpMatchInfo(this.matchInfo);

    console.log(">>>", this.matchInfo["teamid" +  this.homeOrGuestKey], this.matchInfo["teamname" + this.homeOrGuestKey])

    this.registryDataService.getPlayersByTeam(selectedTeamId).subscribe((players: any[]) => {
      this.players = players;
      this.matchInfo["players" + this.homeOrGuestKey] = [];
      

      var positionPlaceholder = 1;
      this.players.forEach( (player : {name:string, number: string, position: string, id: string}) => {
        const regex = /[a-z]/;
        var filteredName = player.name.split(" ").filter((str) => !regex.test(str)).join(" ");

        const playerToAdd = {
          Name : filteredName,
          shirtNumber : parseInt(player.number),
          Position: (positionPlaceholder <= 6)? positionPlaceholder++ : 99,
          points: 0, 
          captain: false, 
          Libero: 0,
          idLega : player.id,
          PlayerID : player.id,
          positionDescription : player.position

        }
        this.matchInfo["players" + this.homeOrGuestKey].push(playerToAdd)
      }

      );

      console.log(">>> ABOUT TO SYNCH this.matchinfo", this.matchInfo);

      this.matchInfoService.syncUpMatchInfo(this.matchInfo);

      setTimeout(() => {
        this.matchInfoService.getMatchInfoObservable().subscribe((matchInfo: any) => {
          console.log(">>> UPDATING local matchinfo ", matchInfo)
          this.matchInfo = matchInfo
        });
        this.emitTeamSelectedEvent(); 
        this.accordion?.closeAll();
      }, 500); //TODO: Al momento aspetto un attimo prima di emettere l'evento. quando si sistema la sync, si gestisce con gli observable

      console.log(">>> This.players", this.players);
    });
    
  }

  emitTeamSelectedEvent() {
    console.log(">>> TEAM SELECTED EVENT about to be emitted");
    this.teamSelected.emit();
    console.log(">>> TEAM SELECTED EVENT emitted");
  }
}
