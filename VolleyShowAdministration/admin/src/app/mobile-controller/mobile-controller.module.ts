import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';


import {MobileControllerRoutingModule} from './mobile-controller-routing.module';

import { MobileControllerComponent } from './mobile-controller.component';

// Modules
import { MatToolbarModule } from '@angular/material/toolbar'; 
import { MatIconModule } from '@angular/material/icon'; 
import { MatTableModule } from '@angular/material/table'; 
import { MatCardModule} from '@angular/material/card'; 
import { MatButtonModule } from '@angular/material/button'; 
import { MatFormFieldModule } from '@angular/material/form-field'; 
import { MatInputModule } from '@angular/material/input';
import { MatSidenavModule} from '@angular/material/sidenav';
import { MatListModule} from '@angular/material/list';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatSliderModule } from '@angular/material/slider';
import { MatChipsModule } from '@angular/material/chips';
import { MatRadioModule } from '@angular/material/radio';
import { MatAccordion, MatExpansionModule } from '@angular/material/expansion';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import {MatGridListModule} from '@angular/material/grid-list'; 
import {MatTabsModule} from '@angular/material/tabs'; 
import {MatTreeModule} from '@angular/material/tree';
import {MatTooltipModule} from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';

import { BottomNavModule } from 'ngx-bottom-nav';
import { NgxColorsModule } from 'ngx-colors';

// Services
import { MatchInfoService } from '../services/match-info.service';
import { CountdownService } from '../services/countdown.service';
import { ScoreboardConfigService } from '../services/scoreboard-config.service';
import { RegistryDataService } from '../services/registry-data.service';

// Components
import { RemoteControllerComponent } from './remote-controller/remote-controller.component';
import { TeamsComponent } from './teams/teams.component';
import { MatchSettingsComponent } from './match-settings/match-settings.component';
import { PlayerDetailComponent } from './player-detail/player-detail.component';
import { SetsSettingsComponent } from './match-settings/sets-settings/sets-settings.component';
import { TeamSelectorComponent } from './teams/team-selector/team-selector.component';
import { PlayerFormComponent } from './teams/player-form/player-form.component';
import { StartingSixSettingsComponent, StartingSixSettingsDialog } from './match-settings/starting-six-settings/starting-six-settings.component';
import { InSetSettingsComponent } from './match-settings/in-set-settings/in-set-settings.component';
import { EndSetSettingsComponent } from './match-settings/end-set-settings/end-set-settings.component';
import { SplashScreenSettingsComponent } from './match-settings/splash-screen-settings/splash-screen-settings.component';
import { SourceSelectorComponent } from './source-selector/source-selector.component';


@NgModule({
  declarations: [
    MobileControllerComponent,
    RemoteControllerComponent,
    TeamsComponent,
    MatchSettingsComponent,
    PlayerDetailComponent,
    SetsSettingsComponent,
    TeamSelectorComponent,
    PlayerFormComponent,
    StartingSixSettingsComponent,
    StartingSixSettingsDialog,
    InSetSettingsComponent,
    EndSetSettingsComponent,
    SplashScreenSettingsComponent,
    SourceSelectorComponent,
  ],
  imports: [
    CommonModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatGridListModule,
    BottomNavModule,
    MobileControllerRoutingModule,
    MatTabsModule,
    MatListModule,
    MatCardModule,
    MatFormFieldModule,
    MatSlideToggleModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    FormsModule,
    ReactiveFormsModule,
    MatExpansionModule,
    NgxColorsModule,
    MatRadioModule,
    MatTableModule,
    MatDialogModule
  ],
  exports:[
    MobileControllerComponent
  ],
  providers:[
    MatchInfoService,
    CountdownService,
    ScoreboardConfigService,
    RegistryDataService
  ]
})
export class MobileControllerModule { }
