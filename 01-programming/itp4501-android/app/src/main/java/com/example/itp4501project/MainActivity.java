package com.example.itp4501project;

import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.database.sqlite.SQLiteDatabase;
import android.graphics.Color;
import android.graphics.LinearGradient;
import android.graphics.Shader;
import android.os.Bundle;
import android.view.View;
import android.view.animation.AlphaAnimation;
import android.view.animation.Animation;
import android.view.animation.AnimationSet;
import android.view.animation.ScaleAnimation;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import android.view.animation.AnimationUtils;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import java.io.File;

public class MainActivity extends AppCompatActivity {
    private Button btJoinGame;
    private EditText etPlayerName;
    SQLiteDatabase db;
    String sql;

    @Override
    protected void onCreate(Bundle savedInstanceState) {

        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_main);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        btJoinGame = findViewById(R.id.btJoinGame);
        etPlayerName = findViewById(R.id.tbPlayerName);
        SharedPreferences prefs = getSharedPreferences("UserPreferences", MODE_PRIVATE);
        SharedPreferences.Editor editor = prefs.edit();
        Intent musicIntent = new Intent(this, MusicService.class)
                .setAction(MusicService.ACTION_START_MUSIC);
        startService(musicIntent);

        btJoinGame.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Intent intent = new Intent(MainActivity.this, MainMenu.class);
                editor.putString("PlayerName", etPlayerName.getText().toString());
                editor.apply();
                etPlayerName.getText().clear();
                startActivity(intent);
            }
        });

        TextView tvGameTitle = findViewById(R.id.tvGameTitle);
        tvGameTitle.post(() -> {
            Shader rainbow = new LinearGradient(
                    0, 0, tvGameTitle.getWidth(), tvGameTitle.getTextSize(),
                    new int[] {
                            Color.RED,
                            Color.YELLOW,
                            Color.GREEN,
                            Color.CYAN,
                            Color.BLUE,
                            Color.MAGENTA
                    },
                    null, Shader.TileMode.CLAMP);
            tvGameTitle.getPaint().setShader(rainbow);
            tvGameTitle.invalidate();
        });

        boolean isMusicPlaying = prefs.getBoolean("isMusicPlaying", true);
        if (isMusicPlaying) {
            Intent music = new Intent(this, MusicService.class);
            startService(music);
        }

        Context c = getApplicationContext();
        File outFile = c.getDatabasePath("GameHistory");
        String outFileName = outFile.getPath();

        db = SQLiteDatabase.openDatabase(outFileName, null, SQLiteDatabase.CREATE_IF_NECESSARY);
        sql = "DROP TABLE IF EXISTS GameHistory;";
        db.execSQL(sql);

        sql = "CREATE TABLE GameHistory (date TEXT PRIMARY KEY,oppoName TEXT,roundNum INTEGER,win NUMERIC);";
        db.execSQL(sql);
        db.close();



        AnimationSet animationSet = new AnimationSet(true);


        ScaleAnimation scale = new ScaleAnimation(
                0.5f, 1.0f, 0.5f, 1.0f,
                Animation.RELATIVE_TO_SELF, 0.5f,
                Animation.RELATIVE_TO_SELF, 0.5f);
        scale.setDuration(800);


        AlphaAnimation alpha = new AlphaAnimation(0.0f, 1.0f);
        alpha.setDuration(800);

        Animation bounce = AnimationUtils.loadAnimation(this, R.anim.title_bounce);
        tvGameTitle.startAnimation(bounce);

        animationSet.addAnimation(scale);
        animationSet.addAnimation(alpha);

        tvGameTitle.startAnimation(animationSet);





    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        stopService(new Intent(this, MusicService.class));
    }
}