package io.github.lobolobo12.wandarcade;

import android.Manifest;
import android.app.*;
import android.bluetooth.*;
import android.bluetooth.le.*;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.ArrayAdapter;
import java.io.*;
import java.util.*;

@SuppressWarnings("deprecation")
public final class Arcade extends Activity {
    private final Handler ui = new Handler(Looper.getMainLooper());
    private WebView web;
    private BluetoothLeScanner scanner;
    private AlertDialog picker;
    private boolean alive, looking;
    private BluetoothGatt link;
    private BluetoothGattCharacteristic button, led, vibrator;
    private boolean ready, writing;
    private int buzz;
    private static UUID id(String n) {
        return UUID.fromString("64a700" + n + "-f691-4b93-a6f4-0968f5b648f8");
    }
    private static final UUID CCCD = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
    private static final String ORIGIN = "https://appassets.androidplatform.net/";

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        alive = true;
        createGame();
    }

    private boolean recovered;
    private void createGame() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(17,12,57));
        setContentView(web);
        if (Build.VERSION.SDK_INT >= 30) {
            web.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets edges = insets.getInsets(
                    WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                ViewGroup.MarginLayoutParams params = (ViewGroup.MarginLayoutParams) v.getLayoutParams();
                params.setMargins(edges.left, edges.top, edges.right, edges.bottom);
                v.setLayoutParams(params);
                return WindowInsets.CONSUMED;
            });
            getWindow().setDecorFitsSystemWindows(false);
            web.requestApplyInsets();
        }
        WebSettings settings = web.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        // Only bundled game files are visible to the bridge. No internet permission.
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (view != web || !alive) return true;
                end(null);
                ViewGroup parent = (ViewGroup)view.getParent();
                if (parent != null) parent.removeView(view);
                view.destroy();
                if (!recovered) {
                    recovered = true;
                    ui.post(() -> { if (alive) createGame(); });
                } else {
                    new AlertDialog.Builder(Arcade.this).setTitle("Game display closed")
                        .setMessage("Check for updates to Android System WebView, then reopen Wand Arcade.")
                        .setPositiveButton("Close", (dialog, which) -> finish()).setCancelable(false).show();
                }
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest req) {
                String url = req.getUrl().toString();
                if (url.startsWith(ORIGIN)) {
                    String path = url.substring(ORIGIN.length());
                    if (path.matches("(assets/(music/)?)?[a-zA-Z0-9_-]+[.](html|js|css|woff2|webp|mp3)")) {
                        String ext = path.substring(path.lastIndexOf('.') + 1);
                        String mime = ext.equals("mp3") ? "audio/mpeg" : ext.equals("js") ? "application/javascript" :
                            ext.equals("webp") ? "image/webp" : ext.equals("woff2") ? "font/woff2" : "text/" + ext;
                        try {
                            return new WebResourceResponse(mime, mime.startsWith("text") || ext.equals("js") ?
                                "UTF-8" : null, getAssets().open(path));
                        } catch (IOException ignored) {}
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Missing", null, new ByteArrayInputStream(new byte[0]));
            }
        });
        web.addJavascriptInterface(new Controls(), "ArcadeBluetooth");
        web.loadUrl(ORIGIN + "index.html");
    }
    @Override public void onBackPressed() {
        web.evaluateJavascript("window.arcadeBack && window.arcadeBack()", result -> {
            if (!"true".equals(result)) finish();
        });
    }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() {
        alive = false;
        end(null);
        web.destroy();
        super.onDestroy();
    }
    private void event(String name, String data) {
        if (alive) web.evaluateJavascript("window.wandEvent('" + name + "'," + data + ")", null);
    }
    private final class Controls {
        @JavascriptInterface public void connect() { ui.post(() -> {
            if (!alive || looking || link != null) return;
            String[] need = Build.VERSION.SDK_INT >= 31 ?
                new String[]{Manifest.permission.BLUETOOTH_SCAN, Manifest.permission.BLUETOOTH_CONNECT} :
                new String[]{Manifest.permission.ACCESS_FINE_LOCATION};
            looking = true;
            for (String p : need) if (checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(need, 42);
                return;
            }
            scan();
        }); }
        @JavascriptInterface public void disconnect() { ui.post(() -> end(null)); }
        @JavascriptInterface public void feedback(int rgb, int pattern) { ui.post(() -> {
            if (!ready || writing) return;
            buzz = pattern == 1 ? 1 : 2;
            if (!write(led, new byte[]{1, (byte)(rgb >> 8), (byte)rgb})) vibrate();
        }); }
    }
    @Override public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        if (code != 42 || !looking) return;
        if (results.length == 0) { end("denied"); return; }
        for (int result : results) if (result != PackageManager.PERMISSION_GRANTED) { end("denied"); return; }
        scan();
    }

    private final List<BluetoothDevice> devices = new ArrayList<>();
    private ArrayAdapter<String> names;
    private final Runnable timeout = () -> end("lost");
    private final ScanCallback scans = new ScanCallback() {
        @Override public void onScanResult(int type, ScanResult result) {
            ui.post(() -> {
                if (!looking || result.getScanRecord() == null) return;
                String name = result.getScanRecord().getDeviceName();
                if (name == null || !(name.startsWith("Kano-Wand") || name.startsWith("Kano Wand"))) return;
                if (devices.contains(result.getDevice())) return;
                devices.add(result.getDevice());
                names.add(name);
                picker.setTitle("Choose a wand");
            });
        }
        @Override public void onScanFailed(int code) { ui.post(() -> { if (looking) end("lost"); }); }
    };
    private void scan() {
        try {
            BluetoothAdapter adapter = getSystemService(BluetoothManager.class).getAdapter();
            if (adapter == null || !adapter.isEnabled()) { end("denied"); return; }
            scanner = adapter.getBluetoothLeScanner();
            if (scanner == null) { end("denied"); return; }
            devices.clear();
            names = new ArrayAdapter<>(this, android.R.layout.simple_list_item_1);
            picker = new AlertDialog.Builder(this).setTitle("Looking for a Kano wand…")
                .setAdapter(names, (dialog, index) -> attach(devices.get(index)))
                .setNegativeButton("Cancel", (dialog, w) -> end("cancel"))
                .setOnCancelListener(dialog -> end("cancel")).show();
            scanner.startScan(scans);
            ui.postDelayed(timeout, 25000);
        } catch (SecurityException e) { end("denied"); }
    }
    private void stopScan() {
        looking = false;
        ui.removeCallbacks(timeout);
        if (picker != null) { picker.dismiss(); picker = null; }
        if (scanner != null) {
            try { scanner.stopScan(scans); } catch (RuntimeException ignored) {}
            scanner = null;
        }
    }
    private void attach(BluetoothDevice device) {
        stopScan();
        try {
            link = device.connectGatt(this, false, callback, BluetoothDevice.TRANSPORT_LE);
            if (link == null) { end("lost"); return; }
            ui.postDelayed(timeout, 16000);
        } catch (SecurityException e) { end("denied"); }
    }
    private void end(String reason) {
        stopScan();
        ready = writing = false;
        button = led = vibrator = null;
        if (link != null) {
            try { link.disconnect(); link.close(); } catch (SecurityException ignored) {}
            link = null;
        }
        if (reason != null) event(reason, "null");
    }
    private boolean write(BluetoothGattCharacteristic ch, byte[] bytes) {
        if (ch == null || !ready) return false;
        try {
            int noAck = BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE;
            ch.setWriteType((ch.getProperties() & noAck) != 0 ?
                BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE : BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT);
            ch.setValue(bytes);
            writing = link.writeCharacteristic(ch);
            return writing;
        } catch (SecurityException e) { end("denied"); return false; }
    }
    private void vibrate() { write(vibrator, new byte[]{(byte)buzz}); }
    private void subscribe(BluetoothGattCharacteristic channel) {
        if (channel == null || !link.setCharacteristicNotification(channel, true)) { end("lost"); return; }
        BluetoothGattDescriptor d = channel.getDescriptor(CCCD);
        if (d == null) { end("lost"); return; }
        d.setValue(BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE);
        if (!link.writeDescriptor(d)) end("lost");
    }
    private void withLink(BluetoothGatt g, Runnable action) {
        ui.post(() -> {
            if (g != link || !alive) return;
            try { action.run(); } catch (SecurityException e) { end("denied"); }
        });
    }
    private final BluetoothGattCallback callback = new BluetoothGattCallback() {
        @Override public void onConnectionStateChange(BluetoothGatt g, int status, int state) {
            withLink(g, () -> {
                if (status != 0 || state == BluetoothProfile.STATE_DISCONNECTED) end("lost");
                else if (state == BluetoothProfile.STATE_CONNECTED && !g.discoverServices()) end("lost");
            });
        }
        @Override public void onServicesDiscovered(BluetoothGatt g, int status) {
            withLink(g, () -> {
                BluetoothGattService io = g.getService(id("12")), sensor = g.getService(id("11"));
                if (status != 0 || io == null || sensor == null) { end("lost"); return; }
                led = io.getCharacteristic(id("09"));
                button = io.getCharacteristic(id("0d"));
                vibrator = io.getCharacteristic(id("08"));
                subscribe(sensor.getCharacteristic(id("02")));
            });
        }
        @Override public void onDescriptorWrite(BluetoothGatt g, BluetoothGattDescriptor d, int status) {
            withLink(g, () -> {
                if (status != 0) { end("lost"); return; }
                if (d.getCharacteristic().getUuid().equals(id("02"))) subscribe(button);
                else {
                    ready = true;
                    ui.removeCallbacks(timeout);
                    event("connected", "null");
                }
            });
        }
        @Override public void onCharacteristicWrite(BluetoothGatt g, BluetoothGattCharacteristic c, int status) {
            withLink(g, () -> {
                writing = false;
                if (c.getUuid().equals(id("09"))) vibrate();
            });
        }
        @Override public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c) {
            byte[] data = c.getValue();
            if (data != null) receive(g, c.getUuid(), data.clone());
        }
        @Override public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c, byte[] data) {
            receive(g, c.getUuid(), data);
        }
        private void receive(BluetoothGatt g, UUID uuid, byte[] data) {
            withLink(g, () -> {
                if (uuid.equals(id("0d")) && data.length > 0) event("button", data[0] == 1 ? "true" : "false");
                if (uuid.equals(id("02")) && data.length >= 8) {
                    int[] q = new int[4];
                    for (int i = 0; i < 4; i++) q[i] = (data[i*2] & 255) | (data[i*2 + 1] << 8);
                    event("motion", Arrays.toString(q));
                }
            });
        }
    };
}
