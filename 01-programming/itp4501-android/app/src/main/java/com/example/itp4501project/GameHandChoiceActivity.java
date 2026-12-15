package com.example.itp4501project;

import android.content.Intent;
import android.media.MediaPlayer;
import android.os.Bundle;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

public class GameHandChoiceActivity extends AppCompatActivity {
    private TextView tvRound;
    private int round = 0;
    private int hand1 = 0;
    private int hand2 = 0;
    private ImageView imgPlayerHand1;
    private ImageView imgPlayerHand2;
    private Button btConfirmHand;
    private boolean isPlayerTurn = true;
    private String enemyName;
    private MediaPlayer mediaPlayer; // 用於播放音效

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_game_hand);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        Intent intent = getIntent();
        round = intent.getIntExtra("round", 0);
        enemyName = intent.getStringExtra("OppoName");

        tvRound = findViewById(R.id.tvRound);
        tvRound.setText("Round " + round);

        imgPlayerHand1 = findViewById(R.id.imgPlayerHand1);
        imgPlayerHand2 = findViewById(R.id.imgPlayerHand2);
        

        imgPlayerHand1.setOnClickListener(v -> {
            updateHandChoice(1);
            playSound();
        });

        imgPlayerHand2.setOnClickListener(v -> {
            updateHandChoice(2);
            playSound();
        });

        isPlayerTurn = intent.getBooleanExtra("isPlayerTurn", true);
        btConfirmHand = findViewById(R.id.btnConfirmHand);
        btConfirmHand.setOnClickListener(v -> {
            Intent newIntent;
            if (isPlayerTurn) {
                newIntent = new Intent(GameHandChoiceActivity.this, GuessActivity.class);
            } else {
                newIntent = new Intent(GameHandChoiceActivity.this, ResultActivity.class);
            }
            newIntent.putExtra("Hand1", hand1);
            newIntent.putExtra("Hand2", hand2);
            newIntent.putExtra("round", round);
            newIntent.putExtra("OppoName", enemyName);
            newIntent.putExtra("isPlayerTurn", isPlayerTurn);
            startActivity(newIntent);
            finish();
        });
    }

    // 重構手勢選擇邏輯
    private void updateHandChoice(int hand) {
        int[] gestureImages = {R.drawable.rock, R.drawable.paper};
        if (hand == 1) {
            hand1 = (hand1 == 0) ? 5 : 0;
            imgPlayerHand1.setImageResource(gestureImages[hand1 / 5]);
        } else if (hand == 2) {
            hand2 = (hand2 == 0) ? 5 : 0;
            imgPlayerHand2.setImageResource(gestureImages[hand2 / 5]);
        }
    }

    // 播放音效
    private void playSound() {
        if (mediaPlayer != null) {
            mediaPlayer.start();
        }
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (mediaPlayer != null) {
            mediaPlayer.release();
            mediaPlayer = null;
        }
    }
}