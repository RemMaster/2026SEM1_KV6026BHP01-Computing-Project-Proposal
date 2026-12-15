package com.example.itp4501project;

import android.content.Context;
import android.graphics.Color;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.view.animation.Animation;
import android.view.animation.ScaleAnimation;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.RecyclerView;

public class GuessAdapter extends RecyclerView.Adapter<GuessViewHolder> {
    private Context context;
    private String[] guessItems;
    private OnRecyclerViewClickListener clickListener;
    private int selectedPosition = RecyclerView.NO_POSITION;

    // 構造函數，初始化上下文和數據
    public GuessAdapter(Context context, String[] guessItems) {
        this.context = context;
        this.guessItems = guessItems;
    }

    // 設置點擊監聽器
    public void setItemClickListener(OnRecyclerViewClickListener listener) {
        this.clickListener = listener;
    }

    @NonNull
    @Override
    public GuessViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.guess_item, parent, false);
        return new GuessViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull GuessViewHolder holder, int position) {
        // 綁定數據
        holder.tvGuessItem.setText(guessItems[position]);

        // 設置選中狀態的背景顏色
        int backgroundColor = position == selectedPosition
                ? ContextCompat.getColor(context, R.color.selected_item_background)
                : Color.TRANSPARENT;
        holder.itemView.setBackgroundColor(backgroundColor);

        // 設置點擊事件
        holder.itemView.setOnClickListener(v -> {
            // 更新選中位置
            int previousPosition = selectedPosition;
            selectedPosition = holder.getAdapterPosition();
            notifyItemChanged(previousPosition);
            notifyItemChanged(selectedPosition);

            // 觸發縮放動畫
            applyScaleAnimation(holder.itemView);

            // 調用點擊監聽器
            if (clickListener != null) {
                clickListener.onItemClickListener(v);
            }
        });
    }

    // 應用縮放動畫
    private void applyScaleAnimation(View view) {
        ScaleAnimation scaleAnimation = new ScaleAnimation(
                1.0f, 1.2f, // X軸縮放：從正常到1.2倍
                1.0f, 1.2f, // Y軸縮放：從正常到1.2倍
                Animation.RELATIVE_TO_SELF, 0.5f, // 縮放中心X
                Animation.RELATIVE_TO_SELF, 0.5f); // 縮放中心Y
        scaleAnimation.setDuration(200);
        scaleAnimation.setFillAfter(false);
        view.startAnimation(scaleAnimation);
    }

    @Override
    public int getItemCount() {
        return guessItems.length;
    }
}
