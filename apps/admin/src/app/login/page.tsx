import { loginAction } from './actions';

interface Props {
  searchParams: Promise<{ error?: string }>;
}

/**
 * @component
 * @description 16비트 공방 관리자 로그인 페이지. 비밀번호 입력 후 세션 발급
 * @param {string} props.searchParams.error - 로그인 실패 시 전달되는 에러 플래그
 */
export default async function LoginPage({ searchParams }: Props) {
  const { error } = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="px-box w-full max-w-sm p-7">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <span className="border border-[#3A2518] bg-[#FACC15] px-2 py-0.5 text-[10px] font-bold text-[#3A2518]">
            ★ GUILD MASTER
          </span>
          <h1 className="text-lg font-bold text-[#3A2518]">
            SOAP STUDIO ADMIN
          </h1>
        </div>

        <form action={loginAction} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="text-xs font-bold text-[#5C3D2E]"
            >
              비밀번호
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoFocus
              placeholder="••••••••"
              className="px-input px-3 py-2 text-xs text-[#3A2518]"
            />
          </div>

          {error && (
            <p className="border border-[#FDA4AF] bg-[#FFF1F3] px-2.5 py-1.5 text-xs font-bold text-[#E11D48]">
              ! 비밀번호가 올바르지 않아요.
            </p>
          )}

          <button
            type="submit"
            className="px-btn mt-1 bg-[#EC4899] py-2.5 text-xs font-bold text-[#FFFDF7] hover:bg-[#DB2777]"
          >
            공방 관리실 입장 ▶
          </button>
        </form>
      </div>
    </div>
  );
}
