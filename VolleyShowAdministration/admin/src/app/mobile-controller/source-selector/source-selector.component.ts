import { Component, OnInit } from '@angular/core';
import { ScoreboardConfigService } from 'src/app/services/scoreboard-config.service';

@Component({
  selector: 'app-source-selector',
  templateUrl: './source-selector.component.html',
  styleUrls: ['./source-selector.component.css']
})
export class SourceSelectorComponent implements OnInit {
  optionsSource = [{ value: 'escoresheetconnector', viewValue: 'Automatico' }, { value: 'manual', viewValue: 'Manuale' }];
  optionsLeague = [{ value: 'superlega', viewValue: 'Superlega' }, { value: 'A2', viewValue: 'A2' }, { value: 'A3-bianco', viewValue: 'A3 Bianco' }, { value: 'A3-blu', viewValue: 'A3 Blu' }];

  scoreboardConfig : any = {settings : {}};

  constructor(private scoreboardConfigService : ScoreboardConfigService) { }

  ngOnInit(): void {
    this.scoreboardConfigService.getScoreboardConfig().subscribe(
      (config : any) => {
        this.scoreboardConfig = config; 

        this.scoreboardConfig.settings.registry = (this.scoreboardConfig.settings.source == 'escoresheetconnector')? 'fipav' : 'lega';
        this.saveConfig();


        if(!config.settings.registry || !config.settings.source || !config.settings.league){
          this.scoreboardConfig.settings.source = 'manual';
          this.scoreboardConfig.settings.registry = 'lega';
          this.scoreboardConfig.settings.league = 'superlega';

          this.scoreboardConfigService.setScoreboardConfig(this.scoreboardConfig).subscribe(
            ()=>{console.log("Config saved")}
          );
        }
      }
    )
  }

  
  onSelectChange(){

    /*
    this.scoreboardConfig.settings.registry = (this.scoreboardConfig.settings.league == 'superlega' 
      && this.scoreboardConfig.settings.source == 'escoresheetconnector')? 'fipav' : 'lega';
      */
      this.scoreboardConfig.settings.registry = (this.scoreboardConfig.settings.source == 'escoresheetconnector')? 'fipav' : 'lega';

    this.saveConfig();
  }

  saveConfig(){
    this.scoreboardConfigService.setScoreboardConfig(this.scoreboardConfig).subscribe(
      ()=>{console.log("Config saved")}
    );
  }

}
