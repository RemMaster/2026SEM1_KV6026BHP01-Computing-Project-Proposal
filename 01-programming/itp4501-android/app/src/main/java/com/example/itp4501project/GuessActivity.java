package com.example.itp4501project;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

public class GuessActivity extends AppCompatActivity {
    private RecyclerView rvGuess;
    String[] dataArray;
    private GuessAdapter guessAdapter;
    private int guessNum = -1;
    private Button btConfirm;
    private int Round;
//    private int HandSum;      Unnecessary
    private int Hand1 = 0;
    private int Hand2 = 0;
    private TextView tvRound;
    private boolean isPlayerTurn;
    private String oppoName;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_game_guess);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        Intent intent = getIntent();
        Round = intent.getIntExtra("round", 0);
        isPlayerTurn = intent.getBooleanExtra("isPlayerTurn", true);
        oppoName = intent.getStringExtra("OppoName");

        tvRound = findViewById(R.id.tvRound);
        tvRound.setText("Round "+ Round);

        rvGuess = findViewById(R.id.rvGuesss);
        dataArray = getResources().getStringArray(R.array.guess);
        rvGuess.setLayoutManager(new LinearLayoutManager(this));
        guessAdapter = new GuessAdapter(this, dataArray);
        rvGuess.setAdapter(guessAdapter);

        guessAdapter.setItemClickListener(new OnRecyclerViewClickListener() {
            @Override
            public void onItemClickListener(View view) {
                int position = rvGuess.getChildAdapterPosition(view);
                guessNum = Integer.parseInt(dataArray[position].toString());
            }
        });

        btConfirm = findViewById(R.id.btnConfirm);
        btConfirm.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                if(guessNum < 0){
                    Toast.makeText(getApplicationContext(),"Please select a number", Toast.LENGTH_SHORT).show();
                } else{
                    Intent intent = getIntent();
                    Round = intent.getIntExtra("round",0);
//                    HandSum = intent.getIntExtra("HandSum", 0);       Unnecessary
                    Hand1 = intent.getIntExtra("Hand1",0);
                    Hand2 = intent.getIntExtra("Hand2",0);
                    Intent Newintent = new Intent(GuessActivity.this, ResultActivity .class);
                    Newintent.putExtra("round", Round);
                    Newintent.putExtra("Hand1", Hand1);
                    Newintent.putExtra("Hand2", Hand2);
                    Newintent.putExtra("isPlayerTurn", isPlayerTurn);
                    Newintent.putExtra("OppoName", oppoName);
//                    Newintent.putExtra("HandSum", HandSum);           Unnecessary
                    Newintent.putExtra("guessNum", guessNum);
                    startActivity(Newintent);
                    finish();
                }
            }
        });
    }
}
