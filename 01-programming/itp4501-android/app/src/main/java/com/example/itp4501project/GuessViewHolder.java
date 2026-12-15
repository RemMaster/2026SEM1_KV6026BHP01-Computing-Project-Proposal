package com.example.itp4501project;

import android.view.View;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

public class GuessViewHolder extends RecyclerView.ViewHolder {
    protected TextView tvGuessItem;
    public GuessViewHolder(@NonNull View itemView) {
        super(itemView);
        tvGuessItem = itemView.findViewById(R.id.tvGuessItem);
    }
}
