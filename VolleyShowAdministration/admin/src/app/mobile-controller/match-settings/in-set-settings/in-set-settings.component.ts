import { Component, OnInit } from '@angular/core';
import { MatchInfoService } from 'src/app/services/match-info.service';
import { ScoreboardConfigService } from 'src/app/services/scoreboard-config.service';
import { FormBuilder, FormGroup } from '@angular/forms';


@Component({
  selector: 'app-in-set-settings',
  templateUrl: './in-set-settings.component.html',
  styleUrls: ['./in-set-settings.component.css']
})
export class InSetSettingsComponent implements OnInit {

  matchInfo : any = {};
  initialConfig : any = {};

  templateConfigForm: FormGroup;

  constructor(private matchInfoService : MatchInfoService, private scoreboardConfigService : ScoreboardConfigService, private fb: FormBuilder) {
    this.templateConfigForm = this.fb.group({
      showOnlyOnPitch: [false],
      showBanners: [false],
      showTeamLogos: [false]
    });
   }

  ngOnInit(): void {
    this.matchInfoService.getMatchInfoObservable().subscribe((matchInfo: any) => {
      this.matchInfo = matchInfo
    });

    // Fetch the initial value for showOnlyOnPitch from your service
    this.scoreboardConfigService.getTemplateConfig('in-set').subscribe((config: any) => {
      console.log("Getting initial templateconfig: ", config);
      this.initialConfig = config;
      this.templateConfigForm.patchValue({
        showOnlyOnPitch: this.initialConfig.showOnlyOnPitch,
        showBanners: this.initialConfig.showBanners,
        showTeamLogos: this.initialConfig.showTeamLogos
      });
    });

  }

  onSubmit(): void {
    // Update the configuration with the new value
    const updatedConfig = {
      showOnlyOnPitch: this.templateConfigForm.value.showOnlyOnPitch,
      showBanners: this.templateConfigForm.value.showBanners,
      showTeamLogos: this.templateConfigForm.value.showTeamLogos,
    };

    // Call service to save the updated configuration
    this.scoreboardConfigService.setTemplateConfig('in-set', updatedConfig).subscribe((config: any) => {
      this.initialConfig = config;
      console.log('Configuration saved successfully.');
    });
    
  }

}
