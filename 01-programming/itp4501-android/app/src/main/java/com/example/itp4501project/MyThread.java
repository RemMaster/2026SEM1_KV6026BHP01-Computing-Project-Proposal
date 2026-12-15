package com.example.itp4501project;

import android.util.Log;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;

public class MyThread {
    String data = "";
    String urlString;
    int[] listItems;
    public MyThread(String urlString) {
        this.urlString = urlString;
    }
    public int[] getListItems() {
        return listItems;
    }
    public interface MyCallback {
        void onDataReady(int[] data);
    }

    private MyCallback callback;
    public void setCallback(MyCallback callback) {
        this.callback = callback;
    }

    public void fetchJSON() {
        Thread thread = new Thread(new Runnable() {
            @Override
            public void run() {
                try {
                    URL url = new URL(urlString);
                    HttpURLConnection httpURLConnection = (HttpURLConnection) url.openConnection();
                    httpURLConnection.setRequestMethod("GET");
                    httpURLConnection.setConnectTimeout(15000);
                    httpURLConnection.setDoInput(true);
                    httpURLConnection.connect();

                    InputStream inputStream = httpURLConnection.getInputStream();
                    InputStreamReader inputStreamReader = new InputStreamReader(inputStream);

                    int inputStreamData = inputStreamReader.read();
                    while (inputStreamData != -1) {
                        char current = (char) inputStreamData;
                        inputStreamData = inputStreamReader.read();
                        data += current;
                    }
                    Log.d("Get Json", " " + data);
                    readAndParseJSON(data);
                    inputStream.close();
                } catch (Exception e) {
                    e.printStackTrace();
                    Log.d("Parse error", e.getMessage());
                }
            }
        });
        thread.start();
        ;
    }

    public void readAndParseJSON(String data) {
        try {
            JSONObject jsonObject = new JSONObject(data);
            int left = jsonObject.getInt("left");
            int right = jsonObject.getInt("right");
            int guess = jsonObject.getInt("guess");

            listItems = new int[]{left, right, guess};

            if (callback != null) {
                callback.onDataReady(listItems);
            }
        } catch (Exception e) {
            e.printStackTrace();
            Log.d("JSON error", e.getMessage());
        }
    }

}
