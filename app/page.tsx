"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Loader2, Download, ExternalLink } from "lucide-react"

interface ChromeVersion {
  version: string
  revision: string
  downloads: {
    chrome: Array<{
      platform: string
      url: string
    }>
  }
}

interface KnownGoodVersions {
  versions: ChromeVersion[]
}

interface ChromiumHistoryVersion {
  [version: string]: string
}

export default function ChromePortablePage() {
  const [knownGoodVersions, setKnownGoodVersions] = useState<KnownGoodVersions | null>(null)
  const [chromiumHistoryVersions, setChromiumHistoryVersions] = useState<ChromiumHistoryVersion | null>(null)
  const [selectedHistoryMajor, setSelectedHistoryMajor] = useState<string>("")
  const [selectedHistoryVersion, setSelectedHistoryVersion] = useState<string>("")
  const [selectedTestingMajor, setSelectedTestingMajor] = useState<string>("")
  const [selectedTestingVersion, setSelectedTestingVersion] = useState<string>("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch Chrome for Testing versions
        const knownGoodResponse = await fetch("/api/chrome-versions/known-good")
        const knownGoodData = await knownGoodResponse.json()
        setKnownGoodVersions(knownGoodData)

        // Fetch Chromium History versions
        const historyResponse = await fetch("/api/chrome-versions/history")
        const historyData = await historyResponse.json()
        setChromiumHistoryVersions(historyData)
      } catch (error) {
        console.error("Failed to fetch Chrome versions:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const getVersionObject = (version: string) => {
    const parts = version.split(".")
    return {
      milestone: parts[0],
      major: parts[0],
      minor: parts[1],
      build: parts[2],
      patch: parts[3],
    }
  }

  const getMajorVersions = (versions: string[]) => {
    const majors = new Set(versions.map((v) => v.split(".")[0]))
    return Array.from(majors).sort((a, b) => Number.parseInt(b) - Number.parseInt(a))
  }

  const getVersionsForMajor = (versions: string[], major: string) => {
    return versions
      .filter((v) => v.startsWith(major + "."))
      .sort((a, b) => {
        const aParts = a.split(".").map(Number)
        const bParts = b.split(".").map(Number)
        for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
          const aVal = aParts[i] || 0
          const bVal = bParts[i] || 0
          if (aVal !== bVal) return bVal - aVal
        }
        return 0
      })
  }

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">加载 Chrome 版本数据...</span>
        </div>
      </div>
    )
  }

  const historyVersions = chromiumHistoryVersions ? Object.keys(chromiumHistoryVersions) : []
  const testingVersions = knownGoodVersions ? knownGoodVersions.versions.map((v) => v.version) : []

  const historyMajorVersions = getMajorVersions(historyVersions)
  const testingMajorVersions = getMajorVersions(testingVersions)

  const historyVersionsForMajor = selectedHistoryMajor ? getVersionsForMajor(historyVersions, selectedHistoryMajor) : []
  const testingVersionsForMajor = selectedTestingMajor ? getVersionsForMajor(testingVersions, selectedTestingMajor) : []

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Chrome 便携版</h1>
        <p className="text-muted-foreground">下载和制作 Chrome 便携版的完整指南</p>
      </div>

      <Tabs defaultValue="history" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="history">
            Chromium History Versions
            <Badge variant="secondary" className="ml-2">
              Chrome 52 ~ 121
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="testing">
            Chrome for Testing
            <Badge variant="secondary" className="ml-2">
              Chrome 113+
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <a
                  href="https://vikyd.github.io/download-chromium-history-version/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex gap-2"
                >
                  Chromium History Versions Download
                  <ExternalLink className="h-4 w-4" />
                </a>
              </CardTitle>
              <CardDescription>
                基于 vikyd/download-chromium-history-version 的历史版本下载
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">选择 Chrome 主版本</label>
                  <Select value={selectedHistoryMajor} onValueChange={setSelectedHistoryMajor}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择主版本" />
                    </SelectTrigger>
                    <SelectContent>
                      {historyMajorVersions.map((major) => (
                        <SelectItem key={major} value={major}>
                          Chrome {major}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">选择 Chrome 版本</label>
                  <Select
                    value={selectedHistoryVersion}
                    onValueChange={setSelectedHistoryVersion}
                    disabled={!selectedHistoryMajor}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="选择具体版本" />
                    </SelectTrigger>
                    <SelectContent>
                      {historyVersionsForMajor.map((version) => (
                        <SelectItem key={version} value={version}>
                          {version}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {selectedHistoryVersion && chromiumHistoryVersions && (
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle className="text-lg">制作便携版指南</CardTitle>
                    <CardDescription>Chrome {selectedHistoryVersion} 便携版制作步骤</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {(() => {
                      const position = chromiumHistoryVersions[selectedHistoryVersion]
                      const versionObject = getVersionObject(selectedHistoryVersion)
                      const milestone = versionObject.milestone

                      return (
                        <div className="space-y-6">
                          <div>
                            <h3 className="font-semibold mb-2 flex items-center gap-2">
                              <Download className="h-4 w-4" />
                              获取启动器
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              下载{" "}
                              <a
                                href="https://portableapps.com/apps/internet/google_chrome_portable"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary underline"
                              >
                                Google Chrome Portable
                              </a>{" "}
                              或者{" "}
                              <a
                                href="https://sourceforge.net/projects/portableapps/files/Source/Google%20Chrome/Launcher/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-primary underline"
                              >
                                GoogleChromePortableLauncher
                              </a>
                              <p className="text-sm text-muted-foreground">
                                注意: 不要下载 PortableApps.com_Platform_Setup_xx.x.x.paf.exe
                              </p>
                            </p>
                            <p className="text-sm">
                              用 7-Zip 打开获得启动器{" "}
                              <code className="bg-muted px-1 py-0.5 rounded">GoogleChromePortable.exe</code>
                            </p>
                          </div>

                          <div>
                            <h3 className="font-semibold mb-2 flex items-center gap-2">
                              <Download className="h-4 w-4" />
                              获取主程序
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2">下载离线安装包：</p>
                            <Button asChild variant="outline" className="w-full bg-transparent">
                              <a
                                href={`https://chromium-browser-snapshots.storage.googleapis.com/Win_x64/${position}/mini_installer.exe`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                Win_x64_{position}_mini_installer.exe
                              </a>
                            </Button>
                            <p className="text-sm text-muted-foreground mt-2">
                              离线安装包下载好后，不要运行，用 7-Zip 打开获得主程序{" "}
                              <code className="bg-muted px-1 py-0.5 rounded">chrome.7z</code>
                            </p>
                          </div>

                          <div>
                            <h3 className="font-semibold mb-2">制作便携版</h3>
                            <ol className="text-sm space-y-2 list-decimal list-inside">
                              <li>
                                新建一个文件夹，用来存放便携版，比如{" "}
                                <code className="bg-muted px-1 py-0.5 rounded">{milestone}</code> 文件夹。
                              </li>
                              <li>
                                复制 <code className="bg-muted px-1 py-0.5 rounded">GoogleChromePortable.exe</code>{" "}
                                到这个文件夹，可以改名成自己想要的名称，比如{" "}
                                <code className="bg-muted px-1 py-0.5 rounded">Chrome{milestone}.exe</code>。
                              </li>
                              <li>
                                新建 <code className="bg-muted px-1 py-0.5 rounded">App</code> 文件夹，把{" "}
                                <code className="bg-muted px-1 py-0.5 rounded">chrome.7z</code>{" "}
                                解压到这个目录内，注意只要{" "}
                                <code className="bg-muted px-1 py-0.5 rounded">Chrome-bin</code>{" "}
                                文件夹，完成后的目录结构应该是{" "}
                                <code className="bg-muted px-1 py-0.5 rounded">{milestone}/App/Chrome-bin</code>。
                              </li>
                              <li>
                                双击{" "}
                                <code className="bg-muted px-1 py-0.5 rounded">
                                  GoogleChromePortable.exe (Chrome{milestone}.exe)
                                </code>{" "}
                                即可启动。
                              </li>
                            </ol>
                          </div>
                        </div>
                      )
                    })()}
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="testing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <a
                  href="https://developer.chrome.com/blog/chrome-for-testing"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex gap-2"
                >
                  Chrome for Testing
                  <ExternalLink className="h-4 w-4" />
                </a>
              </CardTitle>
              <CardDescription className="flex">
                基于 Chrome for Testing 的官方测试版本
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">选择 Chrome 主版本</label>
                  <Select value={selectedTestingMajor} onValueChange={setSelectedTestingMajor}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择主版本" />
                    </SelectTrigger>
                    <SelectContent>
                      {testingMajorVersions.map((major) => (
                        <SelectItem key={major} value={major}>
                          Chrome {major}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">选择 Chrome 版本</label>
                  <Select
                    value={selectedTestingVersion}
                    onValueChange={setSelectedTestingVersion}
                    disabled={!selectedTestingMajor}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="选择具体版本" />
                    </SelectTrigger>
                    <SelectContent>
                      {testingVersionsForMajor.map((version) => (
                        <SelectItem key={version} value={version}>
                          {version}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {selectedTestingVersion && (
                <Card className="mt-6">
                  <CardHeader>
                    <CardTitle className="text-lg">安装命令</CardTitle>
                    <CardDescription>使用 Puppeteer Browsers 安装 Chrome {selectedTestingVersion}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-muted p-4 rounded-lg">
                      <code className="text-sm">npx @puppeteer/browsers install chrome@{selectedTestingVersion}</code>
                    </div>
                    <Button
                      variant="outline"
                      className="mt-3 bg-transparent"
                      onClick={() => {
                        navigator.clipboard.writeText(
                          `npx @puppeteer/browsers install chrome@${selectedTestingVersion}`,
                        )
                      }}
                    >
                      复制命令
                    </Button>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div >
  )
}
