import { Card, CardContent, CardHeader, CardTitle } from '@repo/ui/card';

const HomePage = () => {
  return (
    <main className="flex flex-col gap-6 p-6">
      <h1>준비됨</h1>
      <Card>
        <CardHeader>
          <CardTitle>아직 화면이 없습니다</CardTitle>
        </CardHeader>
        <CardContent>요청을 보내면 이 자리에 화면이 만들어집니다.</CardContent>
      </Card>
    </main>
  );
};

export default HomePage;
