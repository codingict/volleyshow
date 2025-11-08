import { Component, OnInit } from '@angular/core';
import { ScoreboardConfigService } from 'src/app/services/scoreboard-config.service';
import { FormBuilder, FormGroup, FormControl, FormArray } from '@angular/forms';

@Component({
  selector: 'app-splash-screen-settings',
  templateUrl: './splash-screen-settings.component.html',
  styleUrls: ['./splash-screen-settings.component.css']
})
export class SplashScreenSettingsComponent implements OnInit {
  
  scoreboardConfig : any = {};
  templateConfigForm: FormGroup;

  constructor(private scoreboardConfigService : ScoreboardConfigService, private fb: FormBuilder) {
    this.templateConfigForm = this.fb.group({
      youtubeUrl: [''],
      showYoutube: [false],
      bannerUrl: [''],
      showBanner: [false],
      seed: ['']
    });

  }

  ngOnInit(): void {
    this.scoreboardConfigService.getTemplateConfig("splash-screen").subscribe((scoreboardConfig : any)=>{
      this.scoreboardConfig = scoreboardConfig;

      this.templateConfigForm.patchValue({
        youtubeUrl: (this.scoreboardConfig.youtubeUrl)? this.scoreboardConfig.youtubeUrl : '',
        showYoutube: (this.scoreboardConfig.showYoutube)? this.scoreboardConfig.showYoutube : false,
        bannerUrl: (this.scoreboardConfig.bannerUrl)? this.scoreboardConfig.bannerUrl : '',
        showBanner: (this.scoreboardConfig.showBanner)? this.scoreboardConfig.showBanner : false
      });

      console.log("Template config splash-screen", this.scoreboardConfig);
      console.log("Form splash-screen", this.templateConfigForm )

    });
  }

  onSubmit(): void {
    this.templateConfigForm.patchValue({
      seed : new Date()
    });

    // Update the configuration with the new value
    const updatedConfig = this.templateConfigForm.value;

    // Call service to save the updated configuration
    this.scoreboardConfigService.setTemplateConfig('splash-screen', updatedConfig).subscribe((config: any) => {
      this.scoreboardConfig = config;
      console.log('Configuration saved successfully.', config);
    });
    
  }

}
