package com.example.itp4501project;

import android.content.Context;
import android.graphics.Color;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

public class OppoAdapter extends RecyclerView.Adapter<OppoViewHolder> {
    Context context;
    String[] mData;
    private OnRecyclerViewClickListener listener; //Object of OnRecyclerViewClickListener
    private int selectedPosition = RecyclerView.NO_POSITION;

    public void setItemClickListener(OnRecyclerViewClickListener itemClickListener) { //build setItemClickListener（）inside the Adapter
        listener = itemClickListener;
    }

    public OppoAdapter(Context context, String[] mData) {
        this.context = context;
        this.mData = mData;
    }

    @NonNull
    @Override
    public OppoViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.oppo_item, parent, false);
        OppoViewHolder oppoviewholder = new OppoViewHolder(view);
        if (listener != null) {
            view.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    listener.onItemClickListener(v);
                }
            });
        }
        return oppoviewholder;
    }

    @Override
    public void onBindViewHolder(@NonNull OppoViewHolder holder, int position) {
        holder.txtOppoItem.setText(mData[position]);

        if (position == selectedPosition) {
            holder.itemView.setBackgroundColor(Color.LTGRAY);
        } else {
            holder.itemView.setBackgroundColor(Color.TRANSPARENT);
        }

        holder.itemView.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                notifyItemChanged(selectedPosition);
                selectedPosition = holder.getAdapterPosition();
                notifyItemChanged(selectedPosition);

                if (listener != null) {listener.onItemClickListener(v);}
            }
        });
    }

    @Override
    public int getItemCount() {
        return mData.length;
    }

}
