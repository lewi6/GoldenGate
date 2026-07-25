import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Flame } from 'lucide-react'
import { useApp } from '@/store/app-store'
import { Button } from '@/components/ui/button'
import { Input, Label } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function OwnerLoginPage() {
  const { login, session } = useApp()
  const navigate = useNavigate()
  const [email, setEmail] = useState('michael@goldenflame.rw')
  const [password, setPassword] = useState('demo')

  if (session) {
    return <Navigate to="/owner" replace />
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,_#f7f0e4_0%,_#f3f4f6_60%)] px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-primary">
            <Flame className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl">Owner sign-in</CardTitle>
          <CardDescription>Demo login — any email and password works.</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault()
              login(email || 'michael@goldenflame.rw', 'Michael')
              navigate('/owner')
            }}
          >
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full">
              Sign in
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
