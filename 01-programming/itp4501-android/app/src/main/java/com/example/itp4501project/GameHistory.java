package com.example.itp4501project;

import android.annotation.SuppressLint;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageButton;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.io.File;
import java.util.ArrayList;
import java.util.List;

public class GameHistory extends AppCompatActivity {
    private ImageButton imgBtHistoryBack;
    SQLiteDatabase db;
    private List<GameRecord> recordList = new ArrayList<>();
    private HistoryAdapter historyAdapter;
    private RecyclerView rvGameHistory;

    @SuppressLint("MissingInflatedId")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_game_history);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        imgBtHistoryBack = findViewById(R.id.imgBtHistoryBack);
        imgBtHistoryBack.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                finish();
            }
        });

        rvGameHistory = findViewById(R.id.rvGameHistory);
        rvGameHistory.setLayoutManager(new LinearLayoutManager(this));
        Context c = getApplicationContext();
        File outFile = c.getDatabasePath("GameHistory");
        String outFileName = outFile.getPath();
        db = SQLiteDatabase.openDatabase(outFileName, null, SQLiteDatabase.OPEN_READONLY);

        Cursor cursor = db.rawQuery("SELECT * FROM GameHistory ORDER BY date DESC", null);
        while (cursor.moveToNext()) {
            String dateTime = cursor.getString(cursor.getColumnIndexOrThrow("date"));
            String[] parts = dateTime.split(" ");
            String date = parts[0];
            String time = (parts.length > 1) ? parts[1] : "";
            String oppo = cursor.getString(cursor.getColumnIndexOrThrow("oppoName"));
            int win = cursor.getInt(cursor.getColumnIndexOrThrow("win"));
            int round = cursor.getInt(cursor.getColumnIndexOrThrow("roundNum"));
            String result;
            if(win == 1){
                result = "Win at round " + round;
            } else{
                result = "Lose at round " + round;
            }

            recordList.add(new GameRecord(date, time, oppo, result));
        }
        cursor.close();
        db.close();

        historyAdapter = new HistoryAdapter(recordList);
        rvGameHistory.setAdapter(historyAdapter);
    }
}