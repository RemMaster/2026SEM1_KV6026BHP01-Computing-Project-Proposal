package com.example.itp4501project;

import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.database.sqlite.SQLiteDatabase;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import java.io.File;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

public class ResultActivity extends AppCompatActivity {
    private TextView tvRound;
    private int Round, PlayerHand1, PlayerHand2, OppoHand1, OppoHand2, GuessNum;
    private int HandSum = 0;
    private boolean isPlayerTurn;
    private ImageView imgOppoHand1, imgOppoHand2, imgPlayerHand1, imgPlayerHand2;
    private int[] gestureImages = {
            R.drawable.rock,
            R.drawable.paper
    };
    int[] dataArray;
    MyThread myThread;
    String url = "https://assign-mobileasignment-ihudikcgpf.cn-hongkong.fcapp.run";
    private Button btnContinue;
    private TextView tvGameResult;
    private String oppoName, sql;
    SQLiteDatabase db;


    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_game_result);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        Intent intent = getIntent();
        Round = intent.getIntExtra("round", 0);
        oppoName = intent.getStringExtra("OppoName");
        isPlayerTurn = intent.getBooleanExtra("isPlayerTurn", true);
        Log.d("CheckTurn", isPlayerTurn + "");

        tvRound = findViewById(R.id.tvRound);
        tvRound.setText("Round " + Round);

        PlayerHand1 = intent.getIntExtra("Hand1", 0);
        PlayerHand2 = intent.getIntExtra("Hand2", 0);

        imgPlayerHand1 = findViewById(R.id.imgPlayerHand1);
        imgPlayerHand2 = findViewById(R.id.imgPlayerHand2);
        if (PlayerHand1 == 0) {
            imgPlayerHand1.setImageResource(gestureImages[0]);
        } else if (PlayerHand1 == 5) {
            imgPlayerHand1.setImageResource(gestureImages[1]);
        }
        if (PlayerHand2 == 0) {
            imgPlayerHand2.setImageResource(gestureImages[0]);
        } else if (PlayerHand2 == 5) {
            imgPlayerHand2.setImageResource(gestureImages[1]);
        }

        imgOppoHand1 = findViewById(R.id.imgOppoHand1);
        imgOppoHand2 = findViewById(R.id.imgOppoHand2);
        myThread = new MyThread(url);
        myThread.setCallback(new MyThread.MyCallback() {
            @Override
            public void onDataReady(int[] data) {
                runOnUiThread(() -> {
                    dataArray = data;
                    OppoHand1 = dataArray[0];
                    OppoHand2 = dataArray[1];
                    // 顯示圖片
                    if (OppoHand1 == 0) {
                        imgOppoHand1.setImageResource(gestureImages[0]);
                    } else if (OppoHand1 == 5) {
                        imgOppoHand1.setImageResource(gestureImages[1]);
                    }

                    if (OppoHand2 == 0) {
                        imgOppoHand2.setImageResource(gestureImages[0]);
                    } else if (OppoHand2 == 5) {
                        imgOppoHand2.setImageResource(gestureImages[1]);
                    }

                    btnContinue = findViewById(R.id.btnContinue);
                    tvGameResult = findViewById(R.id.tvResult);
                    HandSum = PlayerHand1 + PlayerHand2 + OppoHand1 + OppoHand2;
                    GuessNum = intent.getIntExtra("guessNum", 0);
                    if (isPlayerTurn) {
                        if (HandSum == GuessNum) {
                            btnContinue.setText("Finish");
                            tvGameResult.setText("You Win this round!");
                            btnContinue.setOnClickListener(new View.OnClickListener() {
                                @Override
                                public void onClick(View v) {
                                    Context c = getApplicationContext();
                                    File outFile = c.getDatabasePath("GameHistory");
                                    String outFileName = outFile.getPath();
                                    String dateTime = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.getDefault()).format(new Date());
                                    db = SQLiteDatabase.openDatabase(outFileName, null, SQLiteDatabase.OPEN_READWRITE);
                                    ContentValues contentValues = new ContentValues();
                                    contentValues.put("date", dateTime);
                                    contentValues.put("oppoName", oppoName);
                                    contentValues.put("roundNum", Round);
                                    contentValues.put("win", 1);
                                    db.insert("GameHistory", null, contentValues);
                                    db.close();

//                                    Intent NewIntent = new Intent(ResultActivity .this, MainMenu.class);
//                                    startActivity(NewIntent);
                                    finish();
                                }
                            });
                        } else {
                            btnContinue.setText("Continue");
                            tvGameResult.setText(" ");
                            btnContinue.setOnClickListener(new View.OnClickListener() {
                                @Override
                                public void onClick(View v) {
                                    Intent NewIntent = new Intent(ResultActivity.this, GameHandChoiceActivity.class);
                                    NewIntent.putExtra("round", Round + 1);
                                    NewIntent.putExtra("OppoName", oppoName);
                                    NewIntent.putExtra("isPlayerTurn", false);
                                    startActivity(NewIntent);
                                    finish();
                                }
                            });
                        }
                    } else {
                        if (HandSum == dataArray[2]) {
                            btnContinue.setText("Finish");
                            tvGameResult.setText("You Lose at round " + Round + "!");
                            btnContinue.setOnClickListener(new View.OnClickListener() {
                                @Override
                                public void onClick(View v) {
                                    Context c = getApplicationContext();
                                    File outFile = c.getDatabasePath("GameHistory");
                                    String outFileName = outFile.getPath();
                                    String dateTime = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss", Locale.getDefault()).format(new Date());
                                    db = SQLiteDatabase.openDatabase(outFileName, null, SQLiteDatabase.OPEN_READWRITE);
                                    ContentValues contentValues = new ContentValues();
                                    contentValues.put("date", dateTime);
                                    contentValues.put("oppoName", oppoName);
                                    contentValues.put("roundNum", Round);
                                    contentValues.put("win", 0);
                                    db.insert("GameHistory", null, contentValues);
                                    db.close();

//                                    Intent NewIntent = new Intent(ResultActivity .this, MainMenu.class);
//                                    startActivity(NewIntent);
                                    finish();
                                }
                            });
                        } else {
                            btnContinue.setText("Continue");
                            tvGameResult.setText(" ");
                            btnContinue.setOnClickListener(new View.OnClickListener() {
                                @Override
                                public void onClick(View v) {
                                    Intent NewIntent = new Intent(ResultActivity.this, GameHandChoiceActivity.class);
                                    NewIntent.putExtra("round", Round + 1);
                                    NewIntent.putExtra("isPlayerTurn", true);
                                    NewIntent.putExtra("OppoName", oppoName);
                                    startActivity(NewIntent);
                                    finish();
                                }
                            });
                        }
                    }
                });
            }
        });
        myThread.fetchJSON();


    }
}