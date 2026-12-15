package com.example.itp4501project;

import android.view.View;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

public class HistoryViewHolder extends RecyclerView.ViewHolder {
    TextView tvDate, tvTime, tvOpponent, tvResult;

    public HistoryViewHolder(View itemView) {
        super(itemView);
        tvDate = itemView.findViewById(R.id.tvDate);
        tvTime = itemView.findViewById(R.id.tvTime);
        tvOpponent = itemView.findViewById(R.id.tvOppoName);
        tvResult = itemView.findViewById(R.id.tvWin);
    }
}