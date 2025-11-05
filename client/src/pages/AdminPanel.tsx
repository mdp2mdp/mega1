import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, Trash2 } from 'lucide-react';

export default function AdminPanel() {
  const [, setLocation] = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Check if user is authenticated via localStorage
    const token = localStorage.getItem('adminToken');
    if (!token) {
      setLocation('/admin-login');
    } else {
      setIsAuthenticated(true);
    }
    setIsChecking(false);
  }, [setLocation]);

  const { data: submissions, isLoading, refetch } = trpc.admin.getSubmissions.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const deleteMutation = trpc.admin.deleteSubmission.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminLoginTime');
    setLocation('/admin-login');
  };

  const handleDelete = (id: number) => {
    if (window.confirm('Вы уверены, что хотите удалить эту заявку?')) {
      deleteMutation.mutate({ id });
    }
  };

  if (isChecking || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  const stats = {
    total: submissions?.length || 0,
    today: submissions?.filter(s => {
      const date = new Date(s.createdAt);
      const today = new Date();
      return date.toDateString() === today.toDateString();
    }).length || 0,
    week: submissions?.filter(s => {
      const date = new Date(s.createdAt);
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      return date >= weekAgo;
    }).length || 0,
  };

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-primary">Админ-панель</h1>
          <Button onClick={handleLogout} variant="outline">
            Выход
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="p-6">
            <p className="text-sm text-muted-foreground">Всего заявок</p>
            <p className="text-3xl font-bold text-primary">{stats.total}</p>
          </Card>
          <Card className="p-6">
            <p className="text-sm text-muted-foreground">За 24 часа</p>
            <p className="text-3xl font-bold text-primary">{stats.today}</p>
          </Card>
          <Card className="p-6">
            <p className="text-sm text-muted-foreground">За 7 дней</p>
            <p className="text-3xl font-bold text-primary">{stats.week}</p>
          </Card>
        </div>

        {/* Submissions */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Заявки</h2>
          
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          ) : submissions && submissions.length > 0 ? (
            <div className="grid gap-4">
              {submissions.map((submission) => (
                <Card key={submission.id} className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-semibold">{submission.name}</h3>
                      <p className="text-sm text-muted-foreground">{submission.company}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(submission.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Телефон</p>
                      <p className="font-medium">{submission.phone}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="font-medium">{submission.email}</p>
                    </div>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-xs text-muted-foreground">Описание</p>
                    <p className="text-sm">{submission.description}</p>
                  </div>
                  
                  <p className="text-xs text-muted-foreground">
                    {new Date(submission.createdAt).toLocaleString('ru-RU')}
                  </p>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center">
              <p className="text-muted-foreground">Нет заявок</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
