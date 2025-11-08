import { Component, OnInit, Renderer2, ElementRef } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { MatchInfoService } from '../services/match-info.service';
import { ScoreboardConfigService } from '../services/scoreboard-config.service';
import { MatDialog } from '@angular/material/dialog';
import { SourceSelectorComponent } from './source-selector/source-selector.component';
import { Subscription } from 'rxjs';


@Component({
  selector: 'app-mobile-controller',
  templateUrl: './mobile-controller.component.html',
  styleUrls: ['./mobile-controller.component.css']
})

/**
 * @description
 * Controls visualization logic for the mobile controller view and interacts
 * with services to get/update values
 */
export class MobileControllerComponent implements OnInit {
  wakeupScreen = true;

  currentRoute: string = "";
  private routeSubscription: Subscription;

  scoreboardConfig : any = {settings : {}};
  optionsSource = [{ value: 'escoresheetconnector', viewValue: 'Automatico' }, { value: 'manual', viewValue: 'Manuale' }];
  optionsLeague = [{ value: 'superlega', viewValue: 'Superlega' }, { value: 'A2', viewValue: 'A2' }, { value: 'A3-bianco', viewValue: 'A3 Bianco' }, { value: 'A3-blu', viewValue: 'A3 Blu' }];


  constructor(private matchInfo: MatchInfoService, private scoreboardConfigService : ScoreboardConfigService, private dialog:MatDialog,
    private router:Router, private renderer: Renderer2, private el: ElementRef) {  

    this.routeSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.currentRoute = event.url;
        console.log('Route changed:', this.currentRoute);
      }
    });

    this.router.navigate(["mobile/remote-controller"]);
  }

  ngOnInit(): void {
    // console.log(this.matchInfo.info)

    this.initScoreboardConfig();
    setInterval(() => {
      this.wakeupScreen = !this.wakeupScreen;
      console.log("Waking up screen");
      this.initScoreboardConfig();
    }, 3*1000); // 5 seconds
  

  }

  initScoreboardConfig(){
    this.scoreboardConfigService.getScoreboardConfig().subscribe(
      (config : any) => {
        this.scoreboardConfig = config; 

        if(!config.settings.registry || !config.settings.source || !config.settings.league){
          console.log("Setting some default for scoreboardConfig")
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

  getLabel(value: string): string | undefined {
    const keys = [{ value: 'escoresheetconnector', viewValue: 'Automatico' }, { value: 'manual', viewValue: 'Manuale' },{ value: 'superlega', viewValue: 'Superlega' }, { value: 'A2', viewValue: 'A2' }, { value: 'A3-bianco', viewValue: 'A3 Bianco' }, { value: 'A3-blu', viewValue: 'A3 Blu' }];
    const foundOption = keys.find(option => option.value === value);
    return foundOption ? foundOption.viewValue : undefined;
  }


  openDialog(): void {
    const dialogRef = this.dialog.open(SourceSelectorComponent, {
      width: '250px'
    });

    dialogRef.afterClosed().subscribe(result => {
      // This is triggered when the modal is closed
      console.log('The dialog was closed');
      this.initScoreboardConfig();

    });
  }


  // Tentativo di nascondere la toolbar per quando l'app è inclusa nel VolleyHub
  //TODO: Capire se si può fare da qui
  hideVolleyShowNav() {
    const toolbar = this.el.nativeElement.querySelector('mat-toolbar')[0];
    const container = this.el.nativeElement.querySelector('mat-drawer-container');
  
    if (toolbar && toolbar.id != 'volley-show-mobile-toolbar') {
      // Use the Renderer2 to modify the element's style
      this.renderer.setStyle(toolbar, 'display', 'none');
    } else {
      console.log('Element toolbar not found.');
    }

    if (container && container.id != 'vs-app-main-container') {
      // Use the Renderer2 to modify the element's style
      this.renderer.setStyle(container, 'height', '100%');
    } else {
      console.log('Element container not found.');
    }

    
  }

}


