# Architecture Reference

## Slice 내부 구조 예시

```
features/auth/
├── ui/           # LoginForm, AuthButton 등
├── model/        # useAuth, authStore, types
├── api/          # loginApi, logoutApi
├── lib/          # tokenUtils, validation
└── index.ts      # Public API (외부 노출 대상만 export)
```
