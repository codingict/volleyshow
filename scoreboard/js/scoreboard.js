
var timeoutIsShow=false;
var subTimeout=null;
var subIsShow=0;   // 0: none subst.   1: subst. team home   2: subst. team guest
var vcIsShow=false;
var endSetIsShow=false;

var templatePlayer1="";
var templatePlayer2="";
var timeoutInterval=null;
players1=[];
players2=[];
sublist1=[];
sublist2=[];


var sortPlayer="shirt";
var view_all_player=true;

//const templateUrl_logo = "https://www.legavolley.it/GetLogo.aspx?Field=LogoWeb&maxWidth=220&Proc=LogoSquadra&Web=0&Char=False&Key={team_id}";
//const templateUrl_logo =     "https://www.legavolley.it/GetLogo.aspx?Field=LogoWeb&maxWidth=300&Proc=LogoSquadra&Web=1&Char=False&Key={team_id}";
//const templateUrl_player = "https://www.legavolley.it/Foto.aspx?heightImg=400&Key={player_id}";
const templateUrl_scoreboard = "/volleyshow/getImage?type={type}&id={id}&registry={registry}";

var currentTimeoutStatus = {}; //'teamCalling' possible values : none, home, guest

function getInfo(){
	$.ajax({
		url:"/volleyshow/getInfo",
		contentType:"application/json",
		type:"get",
		success:function(result){
			console.log("getInfo: ", result); //DEBUG
			console.log("Event: ", result.event); //DEBUG
			/*
			*  [value]="0">Match
			*  [value]="2">Timeout
			*  [value]="4">Challenge Team A
			*  [value]="5">Challenge Team B
			*  [value]="6">Sub Team A
			*  [value]="7">Sub Team B
			*  [value]="9">Fine Set
			*/
			
			// If not receiving data from escoresheet, hide the current template, and show splashpage
			if(result.is_receiving){
				$('#splash').hide();
				$('#main').show();
			}else{
				$('#splash').show();
				$('#main').hide();
			}

			// DP during dev, I'll just show the current template
			$('#splash').hide();
			$('#main').show();

			updateValue(result.teamname1,"teamname1");
			updateValue(result.teamname2,"teamname2");

			updateValue(result.teamcode1,"teamcode1");
			updateValue(result.teamcode2,"teamcode2");

			
			if(result.teamcolor1==null && result.teamcolor2==null){
				result.teamcolor1="FF0000";
				result.teamcolor2="0000FF";
			}
			
			if(scoreboardConfig.settings && scoreboardConfig.settings.registry){
				if (result.teamid1) {
					let urlTeamId1 = templateUrl_scoreboard.replace(/\{type\}/g, 'teamLogo')
										.replace(/\{id\}/g, result.teamid1)
										.replace(/\{registry\}/g, scoreboardConfig.settings.registry);
					$('.boxhomelogo').css('background-image', 'url(' + urlTeamId1 + ')');
				}
	
				if (result.teamid2) {
					let urlTeamId2 = templateUrl_scoreboard.replace(/\{type\}/g, 'teamLogo')
										.replace(/\{id\}/g, result.teamid2)
										.replace(/\{registry\}/g, scoreboardConfig.settings.registry);
					$('.boxguestlogo').css('background-image', 'url(' + urlTeamId2 + ')');
				}
			}


			document.documentElement.style.setProperty('--color_home', '' + result.teamcolor1);
			document.documentElement.style.setProperty('--color_guest', '' + result.teamcolor2);
			

			updateValue(result.score1,"score1");
			updateValue(result.score2,"score2");
			updateValue(result.set,"set");
			updateValue(result.set1,"set1");
			updateValue(result.set2,"set2");
			updateValue(result.sub1,"sub1");
			updateValue(result.sub2,"sub2");
			updateValue(result.vc1,"vc1");
			updateValue(result.vc2,"vc2");
			updateValue(result.timeout1,"timeout1");
			updateValue(result.timeout2,"timeout2");

			// Check and set current timeout status
			if(result.timeout1 > currentTimeoutStatus.home) 
				{currentTimeoutStatus.teamCalling = 'home'; currentTimeoutStatus.hasBeenCalled = true}
			else if(result.timeout2 > currentTimeoutStatus.guest) 
				{currentTimeoutStatus.teamCalling = 'guest'; currentTimeoutStatus.hasBeenCalled = true};
			currentTimeoutStatus.home = result.timeout1;
			currentTimeoutStatus.guest = result.timeout2;
			if(currentTimeoutStatus.hasBeenCalled)
				updateValue((currentTimeoutStatus.teamCalling == 'home')? result.teamname1 : result.teamname2, "timeoutTeam");
			
			players1=result.players1;
			players2=result.players2;
			sublist1=result.subList1;
			sublist2=result.subList2;

			// inserisce lista giocatori
			$("#players1").empty();
			$("#players2").empty();
			
			//prendi il giocatore in battuta
			serve1Player=0; // result.lineUp1[0];
			serve2Player=0; //result.lineUp2[0];
			
			//TODO: [DP] fix sort exception in more elegant/descriptive way
			if (result.players1){
				//console.log("ordering", sortPlayer);
				switch(sortPlayer){
					case "position":
						result.players1.sort((a,b)=>{return a.Position-b.Position});
						result.players2.sort((a,b)=>{return a.Position-b.Position});
						break;

					case "shirt":
						result.players1.sort((a,b)=>{return a.shirtNumber-b.shirtNumber});
						result.players2.sort((a,b)=>{return a.shirtNumber-b.shirtNumber});
						break;
				}
			}

			var forceShow=false;
			if (view_all_player = true || result.positions1 == null || result.positions1.length == 0)
				forceShow = true;

			function abbreviateName(name) {
				if (name.length > 20) {
					// Split the name into an array of words
					let words = name.trim().split(/\s+/);
					// Use the first word fully, then abbreviate the rest
					return words.map((word, index) => index === 0 ? word : word[0] + '.').join(' ');
				} else {
					return name;
				}
			}

			//TODO: [DP] fix sort exception in more elegant/descriptive way
			if (result.players1) {
				result.players1.forEach(element => {
					let box=templatePlayer1.clone();
					box.find("#playerShirtNumber").html(element.shirtNumber 
						+ ((element.shirtNumber==serve1Player && result.serveHome)?"":"")
						); //+(element.Libero?"L":""));
					box.find("#playerName").html(abbreviateName(element.Name));
					box.find("#playerPoints").html(element.points);
					box.find("#playerImage").attr("src","img/players/"+element.PlayerID+".png");
					
					if(element.Position>0 && element.Position<7){
						box.find("#playerPosition").html(" &middot;&nbsp;");
						box.addClass("position");
					}
					if(element.Libero == 1) box.find("#playerName").append(" <span style='color:#89AEBB'> L1 </span>");
					if(element.Libero == 2) box.find("#playerName").append(" <span style='color:#89AEBB'> L2 </span>");
					if(element.captain) box.find("#playerName").append(" <span style='color:#89AEBB'> C </span>");
					if(element.Libero>0){
						box.addClass("libero");
					}

					if(forceShow){
						box.css("display","table-row");
					}

					
					if(!templateConfig){
						// console.log("SHOW PITCH no config");
						$("#players1").append(box)
					}else if(!templateConfig.showOnlyOnPitch){
						// console.log("SHOW PITCH false");
						$("#players1").append(box)
					}else if(templateConfig.showOnlyOnPitch && element.Position < 7){
						// console.log("SHOW PITCH true but on pitch");
						$("#players1").append(box)
					}
					//$("#players1").append(box);
					
				});
			}


			if(result.coacha1 && result.coachb1){
				box=templatePlayer1.clone();
				box.find("#playerShirtNumber").html('Coach');
				box.find("#playerName").html(result.coacha1);
				box.addClass("coach");
				$("#players1").append(box);
				box=templatePlayer1.clone();
				box.find("#playerShirtNumber").html('Assist');
				box.find("#playerName").html(result.coachb1);
				$("#players1").append(box);
				box.addClass("assist");
			}


			if(forceShow){
				$("#players1").addClass("full");
			}



			forceShow=false;
			if(view_all_player=true || result.positions2==null || result.positions2.length==0)
				forceShow=true;
			
			//TODO: [DP] fix sort exception in more elegant/descriptive way
			if (result.players2){
				result.players2.forEach(element => {
					let box=templatePlayer2.clone();
					box.find("#playerShirtNumber").html(element.shirtNumber+((element.shirtNumber==serve2Player && !result.serveHome)?"":""));//+(element.Libero?"L":""));
					box.find("#playerName").html(abbreviateName(element.Name));
					box.find("#playerPoints").html(element.points);
					box.find("#playerImage").attr("src","img/players/"+element.PlayerID+".png");
					if(element.Position>0 && element.Position<7){
						box.find("#playerPosition").html(" &middot;&nbsp;");
						box.addClass("position");
					}
					if(element.Libero == 1) box.find("#playerName").append(" <span style='color:#89AEBB'> L1 </span>");
					if(element.Libero == 2) box.find("#playerName").append(" <span style='color:#89AEBB'> L2 </span>");
					if(element.captain) box.find("#playerName").append(" <span style='color:#89AEBB'> C </span>");

					if(element.Libero>0){
						
						box.addClass("libero");
					}

					if(forceShow){
						box.css("display","table-row");
					}
					
					if(!templateConfig){
						// console.log("SHOW PITCH no config");
						$("#players2").append(box)
					}else if(!templateConfig.showOnlyOnPitch){
						// console.log("SHOW PITCH false");
						$("#players2").append(box)
					}else if(templateConfig.showOnlyOnPitch && element.Position < 7){
						// console.log("SHOW PITCH true but on pitch");
						$("#players2").append(box)
					}
					//$("#players2").append(box);
					
				});
			}

			if(result.coacha2 && result.coachb2){
				box=templatePlayer2.clone();
				box.find("#playerShirtNumber").html('Coach');
				box.find("#playerName").html(result.coacha2);
				box.addClass("coach");
				$("#players2").append(box);
				
				box=templatePlayer2.clone();
				box.find("#playerShirtNumber").html('Assist');
				box.find("#playerName").html(result.coachb2);
				box.addClass("assist");
				$("#players2").append(box);
			}

			
			if(forceShow){
				$("#players2").addClass("full");
			}
			
			//imposta i set
			//if(result.sets && result.sets.length>3){
			if(result.sets){
				updateValue((result.sets[0])? result.sets[0].scoreA : "." ,  "1sethome");
				updateValue((result.sets[0])? result.sets[0].scoreB : "." ,  "1setguest");
				updateValue((result.sets[1])? result.sets[1].scoreA : "." ,  "2sethome");
				updateValue((result.sets[1])? result.sets[1].scoreB : "." ,  "2setguest");
				updateValue((result.sets[2])? result.sets[2].scoreA : "." ,  "3sethome");
				updateValue((result.sets[2])? result.sets[2].scoreB : "." ,  "3setguest");
				updateValue((result.sets[3])? result.sets[3].scoreA : "." ,  "4sethome");
				updateValue((result.sets[3])? result.sets[3].scoreB : "." ,  "4setguest");
				updateValue((result.sets[4])? result.sets[4].scoreA : "." ,  "5sethome");
				updateValue((result.sets[4])? result.sets[4].scoreB : "." ,  "5setguest");
				
			}	
			if(result.sets){
				for(let i=0;i<result.sets.length;i++){
					let id_home=(i+1).toString()+"sethome";
					let id_guest=(i+1).toString()+"setguest";
					$("[data-field="+id_home+"]").removeClass("active");
					$("[data-field="+id_guest+"]").removeClass("active");
					if(result.sets[i].scoreA>result.sets[i].scoreB){
						$("[data-field="+id_home+"]").addClass("active");
					}else{
						$("[data-field="+id_guest+"]").addClass("active");
					}
				}
			}

			//TODO: Capire perche era stato nascosto
			/*
			for(let i=1;i<6;i++){
				$("[data-field="+i.toString()+"sethome]").hide();
				$("[data-field="+i.toString()+"setguest]").hide();
				// $("#box"+i+"set").hide();
			}
			*/


			for(let i=1;i<result.set;i++){
				if(i<result.set){
					$("[data-field="+i.toString()+"sethome]").show();
					$("[data-field="+i.toString()+"setguest]").show();
					// $("#box"+i+"set").show();
				}
			}


			if(result.serveHome){ //la palla è nella squadra di casa
				$(".serveHome").addClass("active");
				$(".serveGuest").removeClass("active");
			}else{
				$(".serveHome").removeClass("active");
				$(".serveGuest").addClass("active");
			}

			updateValue(result.vcdescription,"vcdescription");
			updateValue(result.vcresult, "vcresult");
			
			
			if(result.set1==3 || result.set2==3) { //in caso di vittoria non visualizza 0-0
				updateValue("","score1");
				updateValue("","score2");
			}
			
			
			//eventi
			switch (result.event){
				case 2: //Timeout
					showTimeout(result.countdowntime);
					break;
				case 4: //VC team 1
					showVC(1);
					break;
				case 5: //VC team 2
					showVC(2);
					break;
				case 6: //Sostituzione team 1
					updateValue(result.teamname1, "substitionTeam");
					if(sublist1 && sublist1.length>0){
						let s=sublist1[sublist1.length-1].split("-");
						showSubstitution(s[0], s[1], 1);
						console.log('SOSTITUZIONE', s)
					}else{
						showSubstitution(0, 0, 1);
					}
					break;
				case 7: //Sostituzione team 2
					updateValue(result.teamname2, "substitionTeam");
					if(sublist2 && sublist2.length>0){
						let s=sublist2[sublist2.length-1].split("-");
						showSubstitution(s[0], s[1], 2);
						console.log('SOSTITUZIONE', s)
					}else{
						showSubstitution(0, 0, 2);
					}
					break;
				//case 9: //Fine Set
				//	showEndSet();
				//	break;
				default:
					hideAllWindow();
					break;
				
			}
		}
	});
}

function getHeaders(){
	var req = new XMLHttpRequest();
	req.open('GET', document.location, false);
	req.send(null);
	var headers = req.getAllResponseHeaders().toLowerCase().split("\r\n");
	for(let h of headers){
		var param=h.split(':');
		if(param[0]=="x-param"){
			$("body").addClass(param[1]);
		}
	}
}


function updateValue(value,id){
	$("[data-field="+id+"]").each(function(index){
		$(this).html(value);
	});
}


function showVC(team){
	if(vcIsShow)
		return;
	
	hideAllWindow();

	$('.challenge').css('display','flex');

	$('.challengeteam1').hide();
	$('.challengeteam2').hide();
	if (team==1) {
		$('.challengeteam1').show();
	}
	if (team==2) {
		$('.challengeteam2').show();
	}
}


function hideVC(){
	$('.challenge').css('display','none');
	subIsShow=0;
}


function showSubstitution(subShirtIn,subShirtOut,team){
	
	if(subIsShow==team)
		return;
	clearTimeout(subTimeout);
	updateValue(subShirtIn,"subShirtIn");
	updateValue(subShirtOut,"subShirtOut");
	
	$('.boxsubstition').removeClass("home");
	$('.boxsubstition').removeClass("guest");
	
	if(team==1){
		$('.boxsubstition').addClass("home");
		for(let p of players1){
			if(p.shirtNumber==subShirtIn){
				updateValue(p.Name,"subNameIn");
				
				if(scoreboardConfig.settings && scoreboardConfig.settings.registry){
					let playerUrlIn = templateUrl_scoreboard.replace(/\{type\}/g, 'player')
						.replace(/\{id\}/g, p.PlayerID)
						.replace(/\{registry\}/g, scoreboardConfig.settings.registry);
					//const playerUrlIn = templateUrl_player.replace(/\{player_id\}/g, p.idLega)
					$('.substitionIn .substitionphoto').css('background-image','url("'+playerUrlIn+'")');
				}

			}

			if(p.shirtNumber==subShirtOut){
				updateValue(p.Name,"subNameOut");
				if(scoreboardConfig.settings && scoreboardConfig.settings.registry){
					let playerUrlOut = templateUrl_scoreboard.replace(/\{type\}/g, 'player')
						.replace(/\{id\}/g, p.PlayerID)
						.replace(/\{registry\}/g, scoreboardConfig.settings.registry);
					//const playerUrlIn = templateUrl_player.replace(/\{player_id\}/g, p.idLega)
					$('.substitionOut .substitionphoto').css('background-image','url("'+playerUrlOut+'")');
				}
			}
		}
		//$('.substitionshirt').css('background-color','var(--color_home)');
	}

	if(team==2){
		$('.boxsubstition').addClass("guest");
		for(let p of players2){
			if(p.shirtNumber==subShirtIn){
				updateValue(p.Name,"subNameIn");
				if(scoreboardConfig.settings && scoreboardConfig.settings.registry){
					let playerUrlIn = templateUrl_scoreboard.replace(/\{type\}/g, 'player')
						.replace(/\{id\}/g, p.PlayerID)
						.replace(/\{registry\}/g, scoreboardConfig.settings.registry);
					//const playerUrlIn = templateUrl_player.replace(/\{player_id\}/g, p.idLega)
					$('.substitionIn .substitionphoto').css('background-image','url("'+playerUrlIn+'")');
				}
			}

			if(p.shirtNumber==subShirtOut){
				updateValue(p.Name,"subNameOut");
				if(scoreboardConfig.settings && scoreboardConfig.settings.registry){
					let playerUrlOut = templateUrl_scoreboard.replace(/\{type\}/g, 'player')
						.replace(/\{id\}/g, p.PlayerID)
						.replace(/\{registry\}/g, scoreboardConfig.settings.registry);
					//const playerUrlIn = templateUrl_player.replace(/\{player_id\}/g, p.idLega)
					$('.substitionOut .substitionphoto').css('background-image','url("'+playerUrlOut+'")');
				}
			}
		}
		//$('.substitionshirt').css('background-color','var(--color_guest)');
	}
	
	if(subShirtIn == 0 && subShirtOut == 0){
		$('.e-sub-generic').show();
		$('.e-sub-out').hide();
		$('.e-sub-in').hide();
	}else{
		$('.e-sub-generic').hide();
		$('.e-sub-out').show();
		$('.e-sub-in').show();
	}
	
	/*
	updateValue(subNameIn,"subNameIn");
	updateValue(subPlayerImageIn,"subPlayerImageIn");
	
	updateValue(subNameOut,"subNameOut");
	updateValue(subPlayerImageOut,"subPlayerImageOut");
	*/
	
	hideAllWindow();
	$('.substition').css('display','flex');
	
	// chiudi automaticamente la finestra dopo 10 sec
	subTimeout = setTimeout(()=>{
		hideSubstitution();
	},10*1000); //TODO: Mettere questo tempo in configurazione (timeout sostituzione timer)
	subIsShow=team;

}


function hideSubstitution(){
	$('.substition').css('display','none');
	// subIsShow=0;
}


function showTimeout(timer=10){
	
	
	if(timeoutIsShow){
		return;
	}
		
	hideAllWindow();
	$('.timeout').css('display','flex');
	let time=timer;
	updateValue(time,"timeouttime");
	
	timeoutInterval=setInterval(()=>{


		time--;
		if(time<1){
			hideTimeout();
		}
		updateValue(time,"timeouttime");
		

	},1000);
	timeoutIsShow=true;
}


function hideTimeout(){
	$('.timeout').css('display','none');
	// timeoutIsShow=false;
	if(timeoutInterval){
		clearInterval(timeoutInterval);
		currentTimeoutStatus.hasBeenCalled = false; //This stops the check on logic to determine current timeout caller
	}
		
}


function showEndSet(){
	if(endSetIsShow)
		return;

	hideAllWindow();
	$('.endset').css('display','flex');
	endSetIsShow=true;
}


function hideEndSet(){
	$('.endset').css('display','none');
	endSetIsShow=false;
}


function hideAllWindow(){
	hideSubstitution();
	subIsShow=0;
	hideVC();
	hideTimeout();
	timeoutIsShow=false;
	hideEndSet();
}


function getTemplates(){
	//player
	templatePlayer1=$("#templatePlayer1");
	templatePlayer2=$("#templatePlayer2");
}


function checkIfImageExists(url, callback) {
	const img = new Image();
	img.src = url;
	
	if (img.complete) {
	  callback(true);
	} else {
	  img.onload = () => {
		callback(true);
	  };
	  
	  img.onerror = () => {
		callback(false);
	  };
	}
}


var templateConfig;

function fetchTemplateConfigFromAPI(){
	var currentTemplateConfig = templateConfig;

    // Create a new XMLHttpRequest object
    const xhr = new XMLHttpRequest();

    // Configure the GET request
    xhr.open('GET', '/volleyshow/getTemplateConfig?templateName=' + 'in-set', true);

    // Set up an event listener for when the request is complete
    xhr.onload = function () {
    if (xhr.status === 200) {
        // Request was successful, handle the response
        const response = JSON.parse(xhr.responseText);
        templateConfig = response;
		// if (templateConfig.colorHome) document.documentElement.style.setProperty('--color_home', '' + templateConfig.colorHome);
    	// if (templateConfig.colorGuest) document.documentElement.style.setProperty('--color_guest', '' + templateConfig.colorGuest);
		document.querySelector('.sgrlogo').style.display = (templateConfig.showBanners)? 'block' : 'none';
		document.querySelector('.boxhomelogo').style.display = (templateConfig.showTeamLogos)? 'block' : 'none';
		document.querySelector('.boxguestlogo').style.display = (templateConfig.showTeamLogos)? 'block' : 'none';
		// If is changed something that requires a reload, reload the page
		if (templateConfig && currentTemplateConfig && templateConfig.showOnlyOnPitch && currentTemplateConfig.showOnlyOnPitch && templateConfig.showOnlyOnPitch != currentTemplateConfig.showOnlyOnPitch) location.reload(); // Reload the page
        console.log('Response:', response);
    } else {
        // Request failed
        console.error('Request failed with status:', xhr.status);
    }
    };

    // Set up an event listener for handling network errors
    xhr.onerror = function () {
    console.error('Network error occurred');
    };

    // Send the GET request
    xhr.send();
}

// Each 5 seconds checks for template config
fetchTemplateConfigFromAPI();
setInterval(fetchTemplateConfigFromAPI, 5*1000); 

getTemplates();
setInterval(getInfo, 0.65*1000); // Moving from 500 to more during dev
// setInterval(()=>{console.log( 'seconds' )},1000); //DEBUG
getInfo();
getHeaders();
console.log("VolleyShow Started");