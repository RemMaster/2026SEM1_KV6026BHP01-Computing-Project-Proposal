package com.example.itp4501project;

import android.content.Context;
import android.graphics.Color;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import java.util.List;

public class HistoryAdapter extends RecyclerView.Adapter<HistoryViewHolder> {
    private List<GameRecord> recordList;
    private OnRecyclerViewClickListener listener; //Object of OnRecyclerViewClickListener

    public void setItemClickListener(OnRecyclerViewClickListener itemClickListener) { //build setItemClickListener（）inside the Adapter
        listener = itemClickListener;
    }

    public HistoryAdapter(List<GameRecord> recordList) {
        this.recordList = recordList;
    }

    @NonNull
    @Override
    public HistoryViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.record_item, parent, false);
        HistoryViewHolder historyViewHolder = new HistoryViewHolder(view);
        if (listener != null) {
            view.setOnClickListener(v -> listener.onItemClickListener(v));
        }
        return historyViewHolder;
    }

    @Override
    public void onBindViewHolder(@NonNull HistoryViewHolder holder, int position) {
        GameRecord record = recordList.get(position);
        holder.tvDate.setText(record.date);
        holder.tvTime.setText(record.time);
        holder.tvOpponent.setText(record.enemyName);
        holder.tvResult.setText(record.result);
    }

    @Override
    public int getItemCount() {
        return recordList.size();
    }
}
