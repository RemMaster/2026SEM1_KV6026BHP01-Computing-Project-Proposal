package com.example.itp4501project;

import android.content.Intent;
import android.database.sqlite.SQLiteDatabase;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.util.Random;

public class SelectOpponent extends AppCompatActivity {
    private RecyclerView rvOppo;
    String[] dataArray;
    private OppoAdapter oppoAdapter;
    public String enemyName;
    private Button btSelectOppo;
    private Button btRandomenemy;
    private String Time;
    SQLiteDatabase db;
    private String PlayerName;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_select_opponent);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        Intent intent = getIntent();
        PlayerName = intent.getStringExtra("PlayerName");

        rvOppo = findViewById(R.id.rvOppo);
        dataArray = getResources().getStringArray(R.array.opponent_name);
        rvOppo.setLayoutManager(new LinearLayoutManager(this));
        oppoAdapter = new OppoAdapter(this, dataArray);
        rvOppo.setAdapter(oppoAdapter);

        oppoAdapter.setItemClickListener(new OnRecyclerViewClickListener() {
            @Override
            public void onItemClickListener(View view) {
                int position = rvOppo.getChildAdapterPosition(view);
                enemyName = dataArray[position].toString();
            }
        });

        btSelectOppo = findViewById(R.id.btSelectOppo);
        btSelectOppo.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if (enemyName == null) {
                    Toast.makeText(getApplicationContext(), "Please select a opponent", Toast.LENGTH_SHORT).show();
                } else {
                    Intent GameIntent = new Intent(SelectOpponent.this, GameHandChoiceActivity.class);

                    Intent intent = new Intent(SelectOpponent.this, GameHandChoiceActivity.class);
                    intent.putExtra("enemyName", enemyName);
                    intent.putExtra("round", 1);
                    intent.putExtra("PlayerName", PlayerName);
                    startActivity(intent);
                    finish();
                }
            }
        });

        btRandomenemy = findViewById(R.id.btRandomenemy);
        btRandomenemy.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                Random random = new Random();
                int index = random.nextInt(dataArray.length);
                enemyName = dataArray[index].toString();

                Intent intent = new Intent(SelectOpponent.this, GameHandChoiceActivity.class);
                intent.putExtra("round", 1);
                intent.putExtra("enemyName", enemyName);
                intent.putExtra("PlayerName", PlayerName);
                startActivity(intent);
                finish();
            }
        });
    }
}