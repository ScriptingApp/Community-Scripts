import { useCallback, useMemo, useState, type CommonViewProps } from "scripting"

type SearchProps = Pick<CommonViewProps, "searchable" | "onSubmit">

export const useSubmittedListSearch = (prompt: string) => {
  const [query, setQuery] = useState("")
  const [keyword, setKeyword] = useState("")
  const [searchPresented, setSearchPresented] = useState(false)

  const clearKeyword = useCallback(() => {
    void withAnimation(Animation.smooth({ duration: 0.3 }), () => setKeyword(""))
  }, [])
  const searchProps = useMemo(() => ({
    searchable: {
      value: query,
      onChanged: value => {
        setQuery(value)
        if (!value && keyword) clearKeyword()
      },
      placement: "navigationBarDrawerAlwaysDisplay",
      prompt,
      presented: {
        value: searchPresented,
        onChanged: presented => {
          setSearchPresented(presented)
          if (!presented) {
            setQuery("")
            setKeyword("")
          }
        },
      },
    },
    onSubmit: { triggers: "search", action: () => {
      void withAnimation(() => setKeyword(query.trim()))
    } },
  } satisfies SearchProps), [query, keyword, prompt, searchPresented, clearKeyword])

  return { keyword, searchProps }
}
