package com.example.itp4501project;

import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.ImageButton;
import android.widget.TextView;
import android.view.animation.Animation;
import android.view.animation.AnimationUtils;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;


public class MainMenu extends AppCompatActivity {
    private TextView tvPlayerName;
    private Button btGameHistory, btClose, btPlayGame;
    private ImageButton btMusicControl;
    private SharedPreferences sharedPreferences;
    private SharedPreferences.Editor editor;
    private static boolean isMusicPlaying = true;
    private int[] volumeIMG = {
            R.drawable.baseline_volume_up_24,
            R.drawable.baseline_volume_off_24
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_main_menu);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        TextView textView2 = findViewById(R.id.tvGameTitle);
        Animation bounce = AnimationUtils.loadAnimation(this, R.anim.title_bounce);
        textView2.startAnimation(bounce);

        // Import player name
        SharedPreferences sharedPreferences = getSharedPreferences("UserPreferences", MODE_PRIVATE);
        SharedPreferences.Editor editor = sharedPreferences.edit();
        String PlayerName = sharedPreferences.getString("PlayerName", "");
        tvPlayerName = findViewById(R.id.tvPlayerName);
        if (PlayerName.isBlank()) {
            PlayerName = "[ ]";
        }
        tvPlayerName.setText(tvPlayerName.getText().toString() + " " + PlayerName);


        // Set initial music button state to on by default
        isMusicPlaying = sharedPreferences.getBoolean("isMusicPlaying", true);
        btMusicControl = findViewById(R.id.btMusicControl);
        btMusicControl.setImageResource(volumeIMG[0]); // Default to volume on

        // Start Game
        btPlayGame = findViewById(R.id.btPlayGame);
        btPlayGame.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent GameIntent = new Intent(MainMenu.this, SelectOpponent.class);
                startActivity(GameIntent);
            }
        });

        // Open game history
        btGameHistory = findViewById(R.id.btGameHistory);
        btGameHistory.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent GameHistoryIntent = new Intent(MainMenu.this, GameHistory.class);
                startActivity(GameHistoryIntent);
            }
        });

        // Back to starting screen
        btClose = findViewById(R.id.btClose);
        btClose.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish();
            }
        });

        isMusicPlaying = sharedPreferences.getBoolean("isMusicPlaying", true);
        Intent musicIntent = new Intent(this, MusicService.class);
        musicIntent.setAction(isMusicPlaying
                ? MusicService.ACTION_START_MUSIC
                : MusicService.ACTION_STOP_MUSIC);
        startService(musicIntent);

        btMusicControl.setOnClickListener(v -> {
            isMusicPlaying = !isMusicPlaying;
            editor.putBoolean("isMusicPlaying", isMusicPlaying).apply();

            Intent intent = new Intent(this, MusicService.class);
            intent.setAction(isMusicPlaying
                    ? MusicService.ACTION_START_MUSIC
                    : MusicService.ACTION_STOP_MUSIC);
            btMusicControl.setImageResource(
                    isMusicPlaying ? volumeIMG[0] : volumeIMG[1]
            );
            startService(intent);
        });
//
//        // Start the service initially to play music
//        Intent music = new Intent(this, MusicService.class);
//        startService(music);
    }
}