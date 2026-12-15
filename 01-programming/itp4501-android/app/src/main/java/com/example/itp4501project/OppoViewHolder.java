package com.example.itp4501project;

import android.view.View;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

public class OppoViewHolder extends RecyclerView.ViewHolder {
    protected TextView txtOppoItem;
    public OppoViewHolder(@NonNull View itemView) {
        super(itemView);
        txtOppoItem = itemView.findViewById(R.id.txtOppoItem);
    }
}
