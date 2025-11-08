import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatchInfoService } from '../../../services/match-info.service';
import { Player, TeamsComponent } from '../teams.component';

@Component({
  selector: 'app-player-form',
  templateUrl: './player-form.component.html',
  styleUrls: ['./player-form.component.css']
})
export class PlayerFormComponent implements OnInit {
  playerForm: FormGroup;

  // Uso il componente team come se fosse un servizio
  //TODO: capire se è buono creare un servizio dedicato
  constructor(private fb: FormBuilder, private playerService: TeamsComponent) {
    this.playerForm = this.fb.group({
      shirtNumber: [''],
      Name: [''],
      Position: [''],
      points: [''],
      captain: [false], 
      Libero: [0], 
      teamKey: [''],
      onTheFlyId: ['']
    });
  }

  ngOnInit() {
    this.playerService.currentPlayer$.subscribe((player) => {
      if (player) {
        this.playerForm.patchValue(player);
      } else {
        this.playerForm.reset();
      }
    });
  }

  onSubmit() {
    // Handle form submission, e.g., update the player details via a service.
    // You can access the form values using this.playerForm.value.
    var playerToBeUpdated : Player = this.playerForm.value;
    console.log(this.playerForm.value, playerToBeUpdated)
    this.playerService.updatePlayer(playerToBeUpdated, playerToBeUpdated.teamKey)
  }
}