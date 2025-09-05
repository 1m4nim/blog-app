// App.tsx
import React, { useState, useEffect } from "react";
import {
  initializeApp,
  getApps,
  getApp,
  type FirebaseApp,
} from "firebase/app";
import {
  getAuth,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  type DocumentData,
} from "firebase/firestore";
import {
  Layout,
  Button,
  Form,
  Input,
  List,
  Card,
  Typography,
  Space,
} from "antd";
import "antd/dist/reset.css"; // Ant Design v5 推奨リセットCSS

const { Header, Content } = Layout;
const { Title, Text } = Typography;

// Firebase 設定
const firebaseConfig = {
  apiKey: "AIzaSyAvwoFXYvyNTflJu9wBnQv6yX5btEy5HKc",
  authDomain: "blog-app-584df.firebaseapp.com",
  projectId: "blog-app-584df",
  storageBucket: "blog-app-584df.appspot.com",
  messagingSenderId: "171014576122",
  appId: "1:171014576122:web:93fd3c77e12c260bf9b643",
  measurementId: "G-XJWKBJ8LS4",
};

// Firebase 初期化
const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<DocumentData[]>([]);
  const [newPost, setNewPost] = useState("");

  // 認証状態監視
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsub();
  }, []);

  // 投稿取得
  useEffect(() => {
    if (!user) {
      setPosts([]);
      return;
    }
    const q = query(
      collection(db, "users", user.uid, "posts"),
      orderBy("createdAt", "desc")
    );
    const unsub = onSnapshot(q, (snapshot) => {
      setPosts(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });
    return () => unsub();
  }, [user]);

  // 投稿追加
  const handleAddPost = async () => {
    if (!user || !newPost.trim()) return;
    try {
      await addDoc(collection(db, "users", user.uid, "posts"), {
        text: newPost,
        createdAt: serverTimestamp(),
      });
      setNewPost("");
    } catch (error) {
      console.error("Error adding document:", error);
    }
  };

  // Googleログイン
  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  // ログアウト
  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header style={{ textAlign: "center", background: "#1677ff" }}>
        <Title level={2} style={{ color: "#fff", margin: 0 }}>
          自分専用ブログ
        </Title>
      </Header>
      <Content
        style={{
          display: "flex",
          flexDirection: "column", // 縦方向をメインに
          justifyContent: "center", // 縦中央
          alignItems: "center",     // 横中央
          padding: "24px",
          minHeight: "calc(100vh - 64px)",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 600,
            display: "flex",
            flexDirection: "column",
            gap: "24px", // カード間の余白
          }}
        >
          {!user ? (
            <Card style={{ textAlign: "center" }}>
              <Title level={4}>ログインしてください</Title>
              <Button type="primary" onClick={handleLogin} block>
                Googleでログイン
              </Button>
            </Card>
          ) : (
            <>
              <Card
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text strong>ログイン中: {user.displayName}</Text>
                <Button type="default" onClick={handleLogout}>
                  ログアウト
                </Button>
              </Card>

              <Card>
                <Form onFinish={handleAddPost}>
                  <Form.Item>
                    <Input.TextArea
                      rows={3}
                      value={newPost}
                      onChange={(e) => setNewPost(e.target.value)}
                      placeholder="新しい記事を書く..."
                    />
                  </Form.Item>
                  <Form.Item>
                    <Button type="primary" htmlType="submit" block>
                      投稿する
                    </Button>
                  </Form.Item>
                </Form>
              </Card>

              <Card title="あなたの記事">
                <List
                  dataSource={posts}
                  renderItem={(post) => (
                    <List.Item>
                      <List.Item.Meta
                        title={<Text>{post.text}</Text>}
                        description={
                          post.createdAt?.toDate
                            ? post.createdAt.toDate().toLocaleString()
                            : "日時なし"
                        }
                      />
                    </List.Item>
                  )}
                />
              </Card>
            </>
          )}
        </div>
      </Content>
    </Layout>
  );
};

export default App;
