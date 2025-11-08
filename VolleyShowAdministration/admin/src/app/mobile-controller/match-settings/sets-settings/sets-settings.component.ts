import { Component, OnInit } from '@angular/core';
import { MatchInfoService } from '../../../services/match-info.service';

@Component({
  selector: 'app-sets-settings',
  templateUrl: './sets-settings.component.html',
  styleUrls: ['./sets-settings.component.css']
})
export class SetsSettingsComponent implements OnInit {
  setsInfo : any = {};
  newSet : any = {set: 0, scoreA: 0, scoreB: 0, isFinish: false};

  constructor(private matchInfoService : MatchInfoService) { }

  ngOnInit(): void {
    this.setsInfo = this.matchInfoService.getMatchInfo();
    console.log("SETS SETTINGS", this.setsInfo);
  }

  saveSetsInfo() {
    this.matchInfoService.syncUpMatchInfo(this.setsInfo);
  }

  addNewSet(){
    this.newSet.set = this.setsInfo.sets.length + 1;
    this.setsInfo.sets.push(this.newSet);
    this.saveSetsInfo();
  }

  deleteSet(index: number) {
    this.setsInfo.sets.splice(index, 1);
  }

  /**
   * Increase team's sets
   * @param key string, matchInfo key related to the team
   */
  increaseTeamSets(key : string){
    console.log("****SETS ++++" + key)
    this.setsInfo[key] = ++this.matchInfoService.getMatchInfo()[key]; //TODO: Probabilmente qui è meglio usare il syncUp
    this.matchInfoService.setMatchInfo(false);
  }

  /**
   * Decrease team's sets
   * @param key string, matchInfo key related to the team
   */
  decreaseTeamSets(key : string){
    console.log("****SETS ---" + key)
    //TODO: Va aggiunta la logica collegata ai set
    this.setsInfo[key] = --this.matchInfoService.getMatchInfo()[key]; //TODO: Probabilmente qui è meglio usare il syncUp
    this.matchInfoService.setMatchInfo(false);
  }
}
