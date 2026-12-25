import React from 'react'
import { useData } from 'vike-react/useData'
import type { Data } from './+data.client'

export default function Page() {
  const { name } = useData<Data>()
  return (
    <>
      <h1>{name}</h1>
      <a href="/product/7">Product 7</a>
    </>
  )
}
