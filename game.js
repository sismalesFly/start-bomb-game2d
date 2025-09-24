

var config = {
    type: Phaser.AUTO,
    width: 800,
    height: 600,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 300 },
            debug: false
        }
    },
    scene: {
        preload: preload,
        create: create,
        update: update
    }
}

var game = new Phaser.Game(config);

function preload() {
    this.load.image('sky', 'assets/sky.png');
    this.load.image('ground', 'assets/platform.png');
    this.load.image('star', 'assets/star.png');
    this.load.image('bomb', 'assets/bomb.png');
    this.load.image('game-over', 'assets/game-over.png');
    this.load.spritesheet('dude'
        , 'assets/dude.png',
        { frameWidth: 32, frameHeight: 48 });
    this.load.image('health', 'assets/health.png');
}

var platforms;
var player;
var stars;
var score = 0;
var scoreText;
var heathText;
var boms;
var healt = 3;
var listIcon = [];


function create() {

    this.add.image(400, 300, 'sky');
    platforms = this.physics.add.staticGroup();

    platforms.create(400, 568, 'ground').setScale(2).refreshBody();
    platforms.create(600, 400, 'ground');
    platforms.create(50, 250, 'ground');
    platforms.create(750, 220, 'ground');

    this.add.image(400, 300, 'start');
    player = this.physics.add.sprite(100, 450, 'dude');
    player.setBounce(0.2);
    player.setCollideWorldBounds(true);
    player.body.setGravityY(20);


    this.physics.add.collider(player, platforms);
    this.anims.create({
        key: 'left',
        frames: this.anims.generateFrameNumbers('dude', { start: 0, end: 3 }),
        frameRate: 10,
        repeat: -1
    });

    this.anims.create({
        key: 'turn',
        frames: [{ key: 'dude', frame: 4 }],
        frameRate: 20
    });

    this.anims.create({
        key: 'right',
        frames: this.anims.generateFrameNumbers('dude', { start: 5, end: 8 }),
        frameRate: 10,
        repeat: -1
    });




    stars = this.physics.add.group({
        key: 'star',
        repeat: 11,
        setXY: { x: 12, y: 0, stepX: 70 }
    });

    stars.children.iterate(function (child) {

        child.setBounceY(Phaser.Math.FloatBetween(0.4, 0.8));

    });
    this.physics.add.collider(stars, platforms);

    this.physics.add.overlap(player, stars, collectStar, null, this);

    //scoreText.setFixedToCamera(true
    //BOMBAS 
    boms = this.physics.add.group();
    this.physics.add.collider(boms, platforms);
    this.physics.add.collider(player, boms, hitBomb, null, this);

    //CAMARA
    var camara = this.cameras.main;
    camara.setBounds(0, 0, 800, 600);
    camara.startFollow(player);

    camara.setDeadzone(150, 150);
    camara.setZoom(2);
    scoreText = this.add.text(16, 400, 'score: 0 ', { fontSize: '32px', fill: '#000' });
    heathText = this.add.text(16, 450, 'healt: 3 ', { fontSize: '32px', fill: '#000' });

    heathText.setScrollFactor(0);
    heathText.setPosition(camara.width - 600, camara.height - 400);
    scoreText.setScrollFactor(0);
    scoreText.setPosition(camara.width - 600, camara.height - 450);
    //    var healthIcon = ;
    //  listIcon.push(healthIcon);


}

function createIconHealt(healt,listIcon) {
    listIcon.push(this.add.image(camara.width - 580, camara.height - 170, 'health'));
    listIcon.push(this.add.image(camara.width - 540, camara.height - 170, 'health'));
    listIcon.push(this.add.image(camara.width - 500, camara.height - 170, 'health'));
    for (let i = 0; i < healt; i++) {
        var icon = this.add.image(camara.width - (i * 32), camara.height - 170, 'health');
        icon.setScrollFactor(0);
        icon.setScale(0.3);
        listIcon.push(icon);
    }

}

function hitBomb(player, boms) {
    player.setTint(0xff0000);
    player.anims.play('turn');
    this.time.delayedCall(1000, () => {
        player.clearTint();
    }, [], this);
    // this.physics.pause();
    // this.add.image(400, 300, 'game-over').setScale(1.5);
    healt--;
    heathText.setText('Healt: ' + healt);
    if (healt <= 0) {
        this.physics.pause();
        this.add.image(400, 300, 'game-over').setScale(1.5);
        scoreText.setText('GAME OVER');
        this.time.delayedCall(3000, () => {
            this.scene.restart();
            score = 0;
            healt = 3;
        }, [], this);
    }
}

function collectStar(player, star) {
    star.disableBody(true, true);
    score += 10;
    scoreText.setText('Score: ' + score);
    if (stars.countActive(true) === 0) {
        stars.children.iterate(function (child) {
            child.enableBody(true, child.x, 0, true, true);
        });
        var x = (player.x < 400) ? Phaser.Math.Between(400, 800) : Phaser.Math.Between(0, 400);
        var bom = boms.create(x, 16, 'bomb');
        bom.setBounce(1);
        bom.setCollideWorldBounds(true);
        bom.setVelocity(Phaser.Math.Between(-200, 200), 20);


        //            bom.allowGravity = false;
    }

}



function heath(listIcon,healt) {
    listIcon.forEach(icon => {
        icon.setScrollFactor(0);
        icon.setScale(0.3);
    });

    if (healt === 2) {
        listIcon[2].setVisible(true);
    }
   

}
var cursors;

function update() {
    //createPlataform(player, this.cameras.main);
    cursors = this.input.keyboard.createCursorKeys();
    if (cursors.left.isDown) {
        player.setVelocityX(-160);

        player.anims.play('left', true);
    }
    else if (cursors.right.isDown) {
        player.setVelocityX(160);

        player.anims.play('right', true);
    }
    else {
        player.setVelocityX(0);

        player.anims.play('turn');
    }

    if (cursors.up.isDown && player.body.touching.down) {
        player.setVelocityY(-330);
    }
}


